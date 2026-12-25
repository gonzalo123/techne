Los nombres `Printer` y `Scanner` apuntaban a la misma clase. Una impresora nueva seguía obligada a implementar dos métodos para poder instanciarse.
Al separar las interfaces, cada dispositivo promete solo lo que hace. Las pruebas crean una impresora y un escáner nuevos con un único método cada uno. También comprueban qué operaciones quedan visibles para el cliente.
## Para conversar
Mover el método que lanza `NotImplementedError` a una clase base evita repetir código. ¿Qué verá ahora el cliente que pregunta si la impresora tiene `scan`?
