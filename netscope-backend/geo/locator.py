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
