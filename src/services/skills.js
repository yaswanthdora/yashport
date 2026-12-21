import { supabase } from '../lib/supabase.js';

function unwrap({ data, error }) {
  if (error) throw error;
  return data;
}

// Get all skills, in display order.
export async function getSkills() {
  return unwrap(
    await supabase
      .from('skills')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true })
  );
}

// Add one skill and return the new row.
export async function addSkill(skill) {
  return unwrap(await supabase.from('skills').insert(skill).select().single());
}

// Update fields of one skill by id and return the updated row.
export async function updateSkill(id, updates) {
  return unwrap(
    await supabase.from('skills').update(updates).eq('id', id).select().single()
  );
}

// Delete one skill by id.
export async function deleteSkill(id) {
  return unwrap(await supabase.from('skills').delete().eq('id', id));
}
