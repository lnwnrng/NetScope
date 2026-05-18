import pytest
from geo.private import is_private_ip
from geo.cache import cache_get, cache_set
from parser.base import GeoInfo


def test_private_loopback():
    assert is_private_ip("127.0.0.1") is True


def test_private_lan():
    assert is_private_ip("192.168.1.100") is True
    assert is_private_ip("10.0.0.1") is True
    assert is_private_ip("172.16.0.1") is True


def test_public_ip():
    assert is_private_ip("8.8.8.8") is False
    assert is_private_ip("1.1.1.1") is False


def test_cache_roundtrip():
    geo = GeoInfo(
        city="Beijing",
        country="China",
        country_code="CN",
        lat=39.9,
        lon=116.4,
        isp="China Telecom",
        is_private=False,
    )
    cache_set("1.2.3.4", geo)
    retrieved = cache_get("1.2.3.4")
    assert retrieved is not None
    assert retrieved.city == "Beijing"
    assert retrieved.lat == pytest.approx(39.9)


def test_cache_miss():
    result = cache_get("255.255.255.0")
    assert result is None
