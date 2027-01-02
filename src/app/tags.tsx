import { useCouple } from '@/features/couple';
import { TagManager } from '@/features/todos';
import { BackButton } from '@/shared/ui/back-button';
import { FormScreen } from '@/shared/ui/form-screen';

export default function TagsScreen() {
  const couple = useCouple();
  return (
    <FormScreen
      description="Son de los dos: lo que cambies aquí también lo verá tu pareja."
      title="Etiquetas"
      top={<BackButton fallback="/todos" />}
    >
      {'couple' in couple ? <TagManager coupleId={couple.couple.id} /> : null}
    </FormScreen>
  );
}
