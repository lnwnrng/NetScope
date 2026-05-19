import aiohttp
from typing import Optional

from parser.base import GeoInfo
from geo.private import is_private_ip
from geo.cache import cache_get, cache_set

_PRIVATE_GEO = GeoInfo(
    city="Local",
    country="Local",
    country_code="",
    lat=0.0,
    lon=0.0,
    isp="Private",
    is_private=True,
)
_API_URL = "http://ip-api.com/batch"
# ip-api's no-arg endpoint returns geo for the caller's egress IP, which is
# exactly what we want for the local machine's "where am I on the map"
# marker. Result is stable per session so we cache the first successful
# response forever in-process.
_LOCAL_API_URL = "http://ip-api.com/json/?fields=status,city,country,countryCode,lat,lon,isp,query"
_local_geo: Optional[GeoInfo] = None


async def lookup_local_geo() -> Optional[GeoInfo]:
    """Geo-locate the local egress IP via ip-api. Result is cached in-process
    on first success. The race between two parallel cold-start callers is
    intentional — both fetches return the same geo so a duplicate request
    is wasted bandwidth at worst, never a correctness issue."""
    global _local_geo
    if _local_geo is not None:
        return _local_geo
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(
                _LOCAL_API_URL,
                timeout=aiohttp.ClientTimeout(total=10),
            ) as resp:
                data = await resp.json()
                if data.get("status") == "success":
                    _local_geo = GeoInfo(
                        city=data.get("city", ""),
                        country=data.get("country", ""),
                        country_code=data.get("countryCode", ""),
                        lat=float(data.get("lat", 0.0)),
                        lon=float(data.get("lon", 0.0)),
                        isp=data.get("isp", ""),
                        is_private=False,
                    )
    except Exception:
        # Leave _local_geo as None — callers fall back to the Beijing stub
        # on the frontend and the next call retries.
        pass
    return _local_geo


async def lookup_geo(ip: str) -> Optional[GeoInfo]:
    if is_private_ip(ip):
        return _PRIVATE_GEO
    cached = cache_get(ip)
    if cached:
        return cached
    results = await batch_lookup([ip])
    return results.get(ip)


async def batch_lookup(ips: list[str]) -> dict[str, Optional[GeoInfo]]:
    result: dict[str, Optional[GeoInfo]] = {}

    for ip in ips:
        if is_private_ip(ip):
            result[ip] = _PRIVATE_GEO
        else:
            cached = cache_get(ip)
            if cached:
                result[ip] = cached

    uncached = [ip for ip in ips if ip not in result]
    if not uncached:
        return result

    try:
        payload = [
            {"query": ip, "fields": "status,city,country,countryCode,lat,lon,isp"}
            for ip in uncached
        ]
        async with aiohttp.ClientSession() as session:
            async with session.post(
                _API_URL,
                json=payload,
                timeout=aiohttp.ClientTimeout(total=10),
            ) as resp:
                data = await resp.json()
                for ip, row in zip(uncached, data):
                    if row.get("status") == "success":
                        geo = GeoInfo(
                            city=row.get("city", ""),
                            country=row.get("country", ""),
                            country_code=row.get("countryCode", ""),
                            lat=row.get("lat", 0.0),
                            lon=row.get("lon", 0.0),
                            isp=row.get("isp", ""),
                            is_private=False,
                        )
                        cache_set(ip, geo)
                        result[ip] = geo
    except Exception:
        pass

    return result
