import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { PaletteProvider } from './palette-provider';

describe('PaletteProvider', () => {
  it('renders its children', async () => {
    await render(
      <PaletteProvider>
        <Text>Contenido</Text>
      </PaletteProvider>,
    );
    expect(screen.getByText('Contenido')).toBeOnTheScreen();
  });
});
