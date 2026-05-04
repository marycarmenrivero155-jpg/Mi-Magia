export async function generateCharacter(preset) {
  const res = await fetch(`/api/generate?preset=${preset}`);
  return await res.json();
}