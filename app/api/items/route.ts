import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export const runtime = 'edge';

export async function GET(request: Request) {
  try {
    const items = await sql`SELECT * FROM scope_items ORDER BY sort_order, category, priority`;
    
    const formatted = items.map((row: any) => ({
      id: row.id,
      priority: row.priority,
      title: row.title,
      category: row.category,
      sowRef: row.sow_ref,
      sstStatus: row.sst_status,
      ourPosition: row.our_position,
      decision: row.decision,
      phase: row.phase,
      timeline: row.timeline,
      dependencies: row.dependencies,
      signedOff: row.signed_off,
      sortOrder: row.sort_order || 99,
      activity: row.activity || []
    }));

    return Response.json(formatted);
  } catch (error: any) {
    console.error('GET error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const itemsToInsert = Array.isArray(body) ? body : [body];
    
    for (const item of itemsToInsert) {
      const id = item.id || crypto.randomUUID();
      
      await sql`
        INSERT INTO scope_items (
          id, priority, title, category, sow_ref, sst_status, our_position,
          decision, phase, timeline, dependencies, signed_off, sort_order, activity
        ) VALUES (
          ${id},
          ${item.priority || 'P1'},
          ${item.title || ''},
          ${item.category || ''},
          ${item.sowRef || ''},
          ${JSON.stringify(item.sstStatus || { label: 'Pending', desc: '' })},
          ${JSON.stringify(item.ourPosition || { label: 'Pending', desc: '' })},
          ${item.decision || 'DISCUSS'},
          ${item.phase || 'Phase 1'},
          ${item.timeline || 'TBD'},
          ${item.dependencies || 'None'},
          ${item.signedOff || false},
          ${item.sortOrder || 99},
          ${JSON.stringify(item.activity || [])}
        )
        ON CONFLICT (id) DO UPDATE SET
          priority = EXCLUDED.priority,
          title = EXCLUDED.title,
          category = EXCLUDED.category,
          sow_ref = EXCLUDED.sow_ref,
          sst_status = EXCLUDED.sst_status,
          our_position = EXCLUDED.our_position,
          decision = EXCLUDED.decision,
          phase = EXCLUDED.phase,
          timeline = EXCLUDED.timeline,
          dependencies = EXCLUDED.dependencies,
          signed_off = EXCLUDED.signed_off,
          sort_order = EXCLUDED.sort_order,
          activity = EXCLUDED.activity
      `;
    }

    return Response.json({ success: true, count: itemsToInsert.length });
  } catch (error: any) {
    console.error('POST error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return Response.json({ error: 'ID required' }, { status: 400 });
    }

    const setClauses: string[] = [];
    const values: any[] = [];

    if (updates.priority !== undefined) {
      setClauses.push('priority = $' + (values.length + 1));
      values.push(updates.priority);
    }
    if (updates.title !== undefined) {
      setClauses.push('title = $' + (values.length + 1));
      values.push(updates.title);
    }
    if (updates.category !== undefined) {
      setClauses.push('category = $' + (values.length + 1));
      values.push(updates.category);
    }
    if (updates.sowRef !== undefined) {
      setClauses.push('sow_ref = $' + (values.length + 1));
      values.push(updates.sowRef);
    }
    if (updates.sstStatus !== undefined) {
      setClauses.push('sst_status = $' + (values.length + 1));
      values.push(JSON.stringify(updates.sstStatus));
    }
    if (updates.ourPosition !== undefined) {
      setClauses.push('our_position = $' + (values.length + 1));
      values.push(JSON.stringify(updates.ourPosition));
    }
    if (updates.decision !== undefined) {
      setClauses.push('decision = $' + (values.length + 1));
      values.push(updates.decision);
    }
    if (updates.phase !== undefined) {
      setClauses.push('phase = $' + (values.length + 1));
      values.push(updates.phase);
    }
    if (updates.timeline !== undefined) {
      setClauses.push('timeline = $' + (values.length + 1));
      values.push(updates.timeline);
    }
    if (updates.dependencies !== undefined) {
      setClauses.push('dependencies = $' + (values.length + 1));
      values.push(updates.dependencies);
    }
    if (updates.signedOff !== undefined) {
      setClauses.push('signed_off = $' + (values.length + 1));
      values.push(updates.signedOff);
    }
    if (updates.sortOrder !== undefined) {
      setClauses.push('sort_order = $' + (values.length + 1));
      values.push(updates.sortOrder);
    }
    if (updates.activity !== undefined) {
      setClauses.push('activity = $' + (values.length + 1));
      values.push(JSON.stringify(updates.activity));
    }

    if (setClauses.length === 0) {
      return Response.json({ error: 'No updates provided' }, { status: 400 });
    }

    values.push(id);
    const query = `UPDATE scope_items SET ${setClauses.join(', ')} WHERE id = $${values.length}`;
    
    await sql(query, values);

    return Response.json({ success: true });
  } catch (error: any) {
    console.error('PUT error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return Response.json({ error: 'ID required' }, { status: 400 });
    }

    await sql`DELETE FROM scope_items WHERE id = ${id}`;

    return Response.json({ success: true });
  } catch (error: any) {
    console.error('DELETE error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
