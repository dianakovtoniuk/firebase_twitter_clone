import { useRef, useState, type SubmitEvent } from 'react';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from '../lib/firebase';
import { api } from '../lib/api';
import { ui } from '../auth/ui';
import type { Post } from './types';

type Props = { uid: string; post?: Post; onSaved: () => void; onCancel?: () => void };

export function PostForm({ uid, post, onSaved, onCancel }: Props) {
  const [title, setTitle] = useState(post?.title ?? '');
  const [text, setText] = useState(post?.text ?? '');
  const [keepPhoto, setKeepPhoto] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setNotice('');
    if (file && (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size >= 5 * 1024 * 1024)) {
      setError('Choose a JPG, PNG or WebP image under 5 MB.');
      return;
    }
    setPending(true);
    const photo = file ? ref(storage, `users/${uid}/posts/${crypto.randomUUID()}`) : null;
    try {
      let imageURL = post && keepPhoto ? post.imageURL : null;
      if (photo && file) {
        await uploadBytes(photo, file, { contentType: file.type });
        imageURL = await getDownloadURL(photo);
      }
      await api(post ? `/posts/${post.id}` : '/posts', { method: post ? 'PUT' : 'POST', body: { title, text, imageURL } });
      if (!post) {
        setTitle('');
        setText('');
        setFile(null);
        if (fileInput.current) fileInput.current.value = '';
        setNotice('Post published.');
      }
      onSaved();
    } catch {
      // Do not leave an orphaned upload behind
      if (photo) await deleteObject(photo).catch(() => {});
      setError('Could not save the post. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form className={ui.stack} onSubmit={handleSubmit}>
      <label className={ui.label}>
        Title
        <input className={ui.input} required maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label className={ui.label}>
        Text
        <textarea className={ui.input} required maxLength={2000} rows={4} value={text}
          onChange={(e) => setText(e.target.value)} />
      </label>
      <label className={ui.label}>
        Photo (optional)
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </label>
      {post?.imageURL && !file && (
        <label className="flex gap-2 text-sm">
          <input type="checkbox" checked={!keepPhoto} onChange={(e) => setKeepPhoto(!e.target.checked)} />
          Remove current photo
        </label>
      )}
      {error && <p role="alert" className={ui.error}>{error}</p>}
      {notice && <p role="status" className={ui.notice}>{notice}</p>}
      <button className={ui.primary} disabled={pending}>{pending ? 'Saving…' : post ? 'Save' : 'Publish'}</button>
      {onCancel && <button type="button" className={ui.secondary} onClick={onCancel}>Cancel</button>}
    </form>
  );
}
