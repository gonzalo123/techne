def test_known_price(app):
    """Ambos catálogos encuentran un precio | Both catalogues find a price"""
    for catalog in (app.Prices, app.IndexedPrices):
        prices = catalog([("tea", 150), ("coffee", 200)])
        assert prices.price("coffee") == 200
        assert prices.price("tea") == 150


def test_display_price(app):
    """La pantalla muestra el precio en céntimos | The display shows the price in cents"""
    prices = app.IndexedPrices([("juice", 250)])
    assert app.display(prices, "juice") == "250 ct"


def design_missing(app):
    """Un código desconocido devuelve None en ambos catálogos | An unknown code returns None in both catalogues"""
    for catalog in (app.Prices, app.IndexedPrices):
        prices = catalog([("milk", 120)])
        assert prices.price("water") is None
        assert app.display(prices, "water") == "?"
        assert catalog([]).price("milk") is None


def design_free(app):
    """Un producto gratuito mantiene su precio de cero | A free item keeps its zero price"""
    for catalog in (app.Prices, app.IndexedPrices):
        prices = catalog([("water", 0), ("tea", 100)])
        assert prices.price("water") == 0
        assert app.display(prices, "water") == "0 ct"


def design_same_client(app):
    """El mismo cliente puede alternar entre los catálogos | The same client can switch catalogues"""
    entries = [("a", 0), ("b", 50)]
    for catalog in (app.Prices, app.IndexedPrices):
        prices = catalog(entries)
        assert [prices.price(k) for k in ("b", "c", "a", "c")] == [50, None, 0, None]
