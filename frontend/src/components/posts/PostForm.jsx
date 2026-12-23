import { useForm } from '../../hooks/useForm';
import { postService } from '../../services';
import { Alert, Button, Checkbox, Input, Modal, Select, Textarea } from '../ui';

const EMPTY_POST = {
  sourcePageId: '', sourceUrl: '', authorName: '', content: '', postedAt: '', permissionConfirmed: false, permissionNote: '',
};

export function PostForm({ sources, onClose, onSaved }) {
  const { field, values, setValue, errors, message, saving, handleSubmit } = useForm(EMPTY_POST, async (input) => {
    await postService.create(input);
    onSaved();
  });

  const sourceOptions = [
    { value: '', label: 'Not in my list' },
    ...sources.map((source) => ({ value: source.id, label: source.name })),
  ];

  // Choosing a source page also fills in the author
  const handleSource = (event) => {
    const source = sources.find((item) => item.id === event.target.value);
    setValue('sourcePageId', event.target.value);
    if (source) setValue('authorName', source.name);
  };

  return (
    <Modal title="Add a post" onClose={onClose} width="max-w-2xl">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {message && <Alert type="error">{message}</Alert>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Source page" options={sourceOptions} {...field('sourcePageId')} onChange={handleSource} />
          <Input label="Author or page name" {...field('authorName')} />
        </div>
        <Input label="Link to the post" type="url" placeholder="https://www.linkedin.com/posts/..." {...field('sourceUrl')} />
        <Textarea label="Post text" rows={7} hint={`${values.content.trim().length} characters, at least 30`} {...field('content')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Date of the post (optional)" type="date" {...field('postedAt')} />
          <Input label="Permission details (optional)" placeholder="Who agreed, and when" {...field('permissionNote')} />
        </div>
        <Checkbox
          label="I have permission from the content owner to use this post"
          checked={values.permissionConfirmed}
          onChange={(event) => setValue('permissionConfirmed', event.target.checked)}
          error={errors.permissionConfirmed}
        />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>Add post</Button>
        </div>
      </form>
    </Modal>
  );
}
