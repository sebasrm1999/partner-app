import type { PropsWithChildren } from 'react';
import { StyleSheet } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

// Space kept between the text being typed and the keyboard: enough to also see
// the button under the last field (rest of the field + gap + button + margin).
const SPACE_ABOVE_KEYBOARD = 100;

/** Scroll view for screens with fields: moves the focused one above the keyboard. */
export function FormScrollView({ children }: Readonly<PropsWithChildren>) {
  return (
    <KeyboardAwareScrollView
      bottomOffset={SPACE_ABOVE_KEYBOARD}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  // Fills the screen when the content is short.
  content: { flexGrow: 1, justifyContent: 'space-between' },
});
