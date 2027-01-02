import type { TodoRepository } from '../data/todo-repository';
import { useTodoRepository } from '../data/todo-repository-context';
import { sortTags, type Tag } from '../domain/tag';
import { useLiveList } from './use-live-list';

const listen = (repository: TodoRepository, ...args: Parameters<TodoRepository['onTagsChange']>) =>
  repository.onTagsChange(...args);

/** The tags of the couple by name, and how to change them. */
export function useTags(coupleId: string, onNotSaved: () => void) {
  const repository = useTodoRepository();
  const { isLoading, items } = useLiveList<Tag>(coupleId, listen);

  return {
    isLoading,
    tags: items && sortTags(items),
    /** Returns the id of the new tag. */
    add: (name: string) => {
      const { id, saved } = repository.addTag(coupleId, name.trim());
      saved.catch(onNotSaved);
      return id;
    },
    rename: (tagId: string, name: string) => {
      repository.renameTag(coupleId, tagId, name.trim()).catch(onNotSaved);
    },
    remove: (tagId: string) => {
      repository.removeTag(coupleId, tagId).catch(onNotSaved);
    },
  };
}
