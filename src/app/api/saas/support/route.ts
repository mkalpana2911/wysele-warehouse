import { NextResponse } from 'next/server';
import { requireSaasAuth, requireSaasRoles } from '../../../../lib/jwtAuth';
import { mutateSaasState } from '../../../../lib/saasRepository';
import type { SaasAnnouncement } from '../../../../types/saas';

export async function POST(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;
  const roleDeny = requireSaasRoles(auth.session, ['SaaS Super Admin']);
  if (roleDeny) return roleDeny;

  const body = (await request.json()) as {
    ticketId: string;
    reply: string;
    resolve: boolean;
  };

  const next = await mutateSaasState((current) => ({
    ...current,
    tickets: current.tickets.map((t) =>
      t.id === body.ticketId
        ? {
            ...t,
            reply: body.reply,
            status: body.resolve ? 'Resolved' : 'In Review',
          }
        : t
    ),
  }));

  return NextResponse.json({ ok: true, tickets: next.tickets });
}

export async function PUT(request: Request) {
  const auth = requireSaasAuth(request);
  if (!auth.ok) return auth.response;
  const roleDeny = requireSaasRoles(auth.session, ['SaaS Super Admin']);
  if (roleDeny) return roleDeny;

  const body = (await request.json()) as {
    title: string;
    audience: SaasAnnouncement['audience'];
    message: string;
  };

  const next = await mutateSaasState((current) => ({
    ...current,
    announcements: [
      {
        id: `ANN-${Date.now().toString().slice(-4)}`,
        title: body.title,
        audience: body.audience,
        message: body.message,
        createdAt: new Date().toISOString().slice(0, 10),
      },
      ...current.announcements,
    ],
  }));

  return NextResponse.json({ ok: true, announcements: next.announcements });
}
