Una subida del IVA afecta a `Invoice`. Un cambio de moneda en el texto afecta a `InvoicePrinter`. Cambiar el destino de los datos afecta a `InvoiceStore`. Cada clase tiene un motivo distinto para cambiar.

La función `issue` coordina las tres operaciones. El test sustituye la presentación y el almacenamiento para comprobar que la coordinación funciona. Ocultar los métodos con un guion bajo no separaría esas responsabilidades.
