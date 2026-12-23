`Room` publica una llegada recorriendo sus suscripciones. Cada observador decide cómo reaccionar al mensaje `joined(name)`. Una lista conserva el orden y admite suscripciones repetidas.
La pantalla de bienvenida puede implementar ese método y suscribirse sin cambiar la sala. Un diccionario que asociara cada tipo conocido a una función seguiría obligando a editarlo al añadir la pantalla.
¿Qué debería ocurrir si la pantalla falla antes de que el contador reciba el aviso?
