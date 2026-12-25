La pantalla ya sabe qué hacer con `None`. Con `self.index[code]`, el catálogo nuevo añade una condición previa al cliente. Tendría que asegurarse de que el producto existe para evitar un `KeyError`.
La sustitución de Liskov se comprueba desde el cliente. Con `self.index.get(code)` ambos catálogos admiten la misma consulta y responden según el mismo contrato.
## Un límite fácil de perder
Prueba `self.index.get(code) or None`. ¿Qué muestra la pantalla para el agua? El cero también es falso en un contexto booleano.
