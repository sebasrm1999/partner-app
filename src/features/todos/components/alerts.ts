import { Alert } from 'react-native';

/** An alert, because the screen that made the change may be closed by then. */
export const alertNotSaved = () =>
  Alert.alert('No se pudo guardar', 'El último cambio se deshizo. Inténtalo de nuevo.');

export const confirmDelete = (title: string, message: string, onConfirm: () => void) =>
  Alert.alert(title, message, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Eliminar', style: 'destructive', onPress: onConfirm },
  ]);

export const confirmDeleteTodo = (title: string, repeats: boolean, onConfirm: () => void) =>
  confirmDelete(
    '¿Eliminar este pendiente?',
    repeats ? `${title}\n\nTambién dejará de repetirse.` : title,
    onConfirm,
  );
