import { getOAuthToken } from './oauth';

export async function uploadToDrive(file: File): Promise<string> {
  const token = await getOAuthToken();
  const metadata = {
    name: file.name,
    mimeType: file.type,
  };
  
  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', file);
  
  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: form,
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    console.error("Drive upload failed:", errorText);
    throw new Error('Failed to upload file to Google Drive');
  }
  
  const data = await response.json();
  
  // Set permission to anyone with link
  await fetch(`https://www.googleapis.com/drive/v3/files/${data.id}/permissions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      role: 'reader',
      type: 'anyone'
    })
  });

  return `https://drive.google.com/uc?export=view&id=${data.id}`;
}
