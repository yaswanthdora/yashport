import { supabase } from '../lib/supabase.js';

function unwrap({ data, error }) {
  if (error) throw error;
  return data;
}

// Get all projects, in display order.
export async function getProjects() {
  return unwrap(
    await supabase
      .from('projects')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true })
  );
}

// Add one project and return the new row.
export async function addProject(project) {
  return unwrap(
    await supabase.from('projects').insert(project).select().single()
  );
}

// Update fields of one project by id and return the updated row.
export async function updateProject(id, updates) {
  return unwrap(
    await supabase.from('projects').update(updates).eq('id', id).select().single()
  );
}

// Delete one project by id.
export async function deleteProject(id) {
  return unwrap(await supabase.from('projects').delete().eq('id', id));
}
