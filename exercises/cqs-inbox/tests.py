def test_read_and_dismiss(app):
    """Lee y descarta los avisos en orden | Reads and dismisses notices in order"""
    inbox = app.Inbox(["Ada", "Lin"])
    assert inbox.preview() == "Ada"
    inbox.dismiss()
    assert inbox.preview() == "Lin"
    inbox.dismiss()
    assert inbox.preview() is None


def test_empty(app):
    """Una bandeja vacía admite ambas operaciones | An empty inbox supports both operations"""
    inbox = app.Inbox([])
    assert inbox.preview() is None
    inbox.dismiss()
    assert inbox.preview() is None


def design_repeat_preview(app):
    """Consultar dos veces muestra el mismo aviso | Previewing twice shows the same notice"""
    inbox = app.Inbox(["Ada", "Lin"])
    assert inbox.preview() == inbox.preview() == "Ada"
    inbox.dismiss()
    assert inbox.preview() == inbox.preview() == "Lin"


def design_dismiss_without_preview(app):
    """Descartar funciona sin consultar antes | Dismiss works without a previous preview"""
    inbox = app.Inbox(["A", "A", "B"])
    inbox.dismiss()
    inbox.dismiss()
    assert inbox.preview() == "B"


def design_command_result(app):
    """Descartar solo cambia el estado y devuelve None | Dismiss only changes state and returns None"""
    inbox = app.Inbox(["A"])
    assert inbox.dismiss() is None
    assert inbox.dismiss() is None
