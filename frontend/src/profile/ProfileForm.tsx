import { useEffect, useState, type ChangeEvent, type SubmitEvent } from 'react';
import type { User } from 'firebase/auth';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from '../lib/firebase';
import { api } from '../lib/api';
import { ui } from '../auth/ui';

type Profile = { name: string; surname: string; bio: string; photoURL: string | null };

export function ProfileForm({ user }: { user: User }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    api<Profile>('/profile').then(setProfile, () => setError('Could not load your profile. Reload the page.'));
  }, []);

  // Free the memory used by the previous preview
  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  if (!profile) return <p className={error ? ui.error : ui.notice}>{error || 'Loading…'}</p>;

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.files?.[0];
    setError('');
    if (!next) return;
    if (!/^image\/(jpeg|png|webp)$/.test(next.type) || next.size >= 5 * 1024 * 1024) {
      setError('Choose a JPG, PNG or WebP image under 5 MB.');
      return;
    }
    setFile(next);
    setPreview(URL.createObjectURL(next));
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setNotice('');
    setPending(true);
    try {
      let { photoURL } = profile!;
      if (file) {
        const avatar = ref(storage, `users/${user.uid}/avatar`);
        await uploadBytes(avatar, file, { contentType: file.type });
        photoURL = await getDownloadURL(avatar);
      }
      setProfile(await api<Profile>('/profile', { method: 'PUT', body: { ...profile, photoURL } }));
      setFile(null);
      await user.reload();
      setNotice('Profile saved.');
    } catch {
      setError('Could not save. Try again.');
    } finally {
      setPending(false);
    }
  }

  const image = preview || profile.photoURL;

  return (
    <form className={ui.stack} onSubmit={handleSubmit}>
      <div className="flex items-center gap-4">
        {image ? (
          <img src={image} alt="Profile photo" referrerPolicy="no-referrer" className="size-20 rounded-full object-cover" />
        ) : (
          <div className="grid size-20 place-items-center rounded-full bg-rose text-2xl font-bold text-white">
            {(profile.name || '?')[0].toUpperCase()}
          </div>
        )}
        <label className={`${ui.link} cursor-pointer`}>
          Change photo
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={chooseFile} />
        </label>
      </div>
      {(['name', 'surname'] as const).map((field) => (
        <label key={field} className={ui.label}>
          {field === 'name' ? 'Name' : 'Surname'}
          <input className={ui.input} maxLength={50} required={field === 'name'} value={profile[field]}
            onChange={(e) => setProfile({ ...profile, [field]: e.target.value })} />
        </label>
      ))}
      <label className={ui.label}>
        Bio
        <textarea className={ui.input} maxLength={160} rows={3} value={profile.bio}
          onChange={(e) => setProfile({ ...profile, bio: e.target.value })} />
      </label>
      {error && <p role="alert" className={ui.error}>{error}</p>}
      {notice && <p role="status" className={ui.notice}>{notice}</p>}
      <button className={ui.primary} disabled={pending}>{pending ? 'Saving…' : 'Save changes'}</button>
    </form>
  );
}
