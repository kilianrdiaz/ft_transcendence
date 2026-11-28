import * as bcrypt from 'bcrypt';
import { copyFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const PASSWORD = 'password123';

// username, visible name and avatar (file in prisma/seed-avatars)
const PEOPLE = [
  { username: 'genis', displayName: 'Genís', avatar: 'husky' },
  { username: 'noemi', displayName: 'Noemi', avatar: 'astro' },
  { username: 'pau', displayName: 'Pau', avatar: 'dino' },
  { username: 'cristhian', displayName: 'Cristhian', avatar: 'cat' },
  { username: 'kilian', displayName: 'Kilian', avatar: 'cup' },
];
const USERNAMES = PEOPLE.map((p) => p.username);
// Users from the previous seed, removed so they don't stay in old databases
const OLD_USERNAMES = ['ana', 'ben', 'carla', 'dani'];

// Same folder the backend serves at /api/uploads/
const UPLOADS_DIR = join(process.cwd(), 'uploads');
const AVATARS_DIR = join(process.cwd(), 'prisma', 'seed-avatars');

// Date relative to today, so the events are always in the future
const at = (days: number, hour: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
};

async function main() {
  const allSeedUsers = [...USERNAMES, ...OLD_USERNAMES];
  // A seed account can clash by username or by email (someone may have
  // registered "kilian@test.com" with another username)
  const isSeedUser = {
    OR: [
      { username: { in: allSeedUsers } },
      { email: { in: allSeedUsers.map((u) => `${u}@test.com`) } },
    ],
  };

  // Groups made only of seed users (and empty groups left from before)
  await prisma.group.deleteMany({
    where: { members: { every: { user: isSeedUser } } },
  });

  // Repeatable: delete the seed users (cascade: their events, friendships, etc.)
  await prisma.user.deleteMany({ where: isSeedUser });

  // Avatars: copied to uploads as if each user had uploaded one
  await mkdir(UPLOADS_DIR, { recursive: true });
  for (const { username, avatar } of PEOPLE) {
    await copyFile(
      join(AVATARS_DIR, `${avatar}.png`),
      join(UPLOADS_DIR, `seed-${username}.png`),
    );
  }

  const [genis, noemi, pau, cristhian, kilian] = await Promise.all(
    PEOPLE.map(async ({ username, displayName }) =>
      prisma.user.create({
        data: {
          passwordHash: await bcrypt.hash(PASSWORD, 10),
          username,
          email: `${username}@test.com`,
          displayName,
          bio: `Hola, soy ${displayName}`,
          avatarUrl: `/api/uploads/seed-${username}.png`,
        },
      }),
    ),
  );
  const everyone = [genis, noemi, pau, cristhian, kilian];

  // Friendships: everyone is friends with everyone
  await prisma.friendship.createMany({
    data: everyone.flatMap((a, i) =>
      everyone.slice(i + 1).map((b) => ({
        requesterId: a.id,
        addresseeId: b.id,
        status: 'ACCEPTED' as const,
      })),
    ),
  });

  const base = { allDay: false };
  const events = [
    // Personal events: only their owner sees them
    {
      ownerId: genis.id,
      title: 'Dentista',
      category: 'Bienestar',
      illustrationIndex: 2,
      color: '#FB7185',
      location: 'Clínica dental',
      startsAt: at(4, 10),
      endsAt: at(4, 11),
      visibility: 'PERSONAL' as const,
    },
    {
      ownerId: noemi.id,
      title: 'Gimnasio',
      category: 'Deporte',
      color: '#34D399',
      location: 'Gimnasio del barrio',
      startsAt: at(1, 19),
      endsAt: at(1, 20),
      visibility: 'PERSONAL' as const,
    },
    {
      ownerId: pau.id,
      title: 'Clase de guitarra',
      category: 'Música',
      color: '#8B5CF6',
      location: 'Escuela de música',
      startsAt: at(2, 18),
      endsAt: at(2, 19),
      visibility: 'PERSONAL' as const,
    },
    {
      ownerId: cristhian.id,
      title: 'Revisión de moto',
      category: 'Viajes',
      illustrationIndex: 2,
      color: '#8B5CF6',
      location: 'Taller',
      startsAt: at(5, 9),
      endsAt: at(5, 10),
      visibility: 'PERSONAL' as const,
    },
    {
      ownerId: kilian.id,
      title: 'Comprar regalos',
      category: 'Otros',
      illustrationIndex: 2,
      color: '#EC4899',
      location: 'Centro comercial',
      startsAt: at(6, 17),
      endsAt: at(6, 19),
      visibility: 'PERSONAL' as const,
    },
    // Public events, with some attendees
    {
      ownerId: pau.id,
      title: 'Concierto en directo',
      category: 'Música',
      color: '#8B5CF6',
      location: 'Sala Apolo',
      startsAt: at(5, 21),
      endsAt: at(5, 23),
      visibility: 'PUBLIC' as const,
      participants: {
        create: [
          { userId: noemi.id, status: 'ACCEPTED' as const },
          { userId: kilian.id, status: 'ACCEPTED' as const },
        ],
      },
    },
    {
      ownerId: cristhian.id,
      title: 'Torneo de pádel',
      category: 'Deporte',
      color: '#FACC15',
      location: 'Club de pádel',
      startsAt: at(3, 10),
      endsAt: at(3, 13),
      visibility: 'PUBLIC' as const,
      participants: {
        create: [{ userId: genis.id, status: 'ACCEPTED' as const }],
      },
    },
    // Between friends
    {
      ownerId: noemi.id,
      title: 'Cena de cumpleaños',
      category: 'Comida',
      color: '#FB923C',
      location: 'Restaurante italiano',
      startsAt: at(8, 21),
      endsAt: at(8, 23),
      visibility: 'SHARED' as const,
      participants: {
        create: [
          { userId: pau.id, status: 'ACCEPTED' as const },
          { userId: cristhian.id, status: 'ACCEPTED' as const },
        ],
      },
    },
    {
      ownerId: kilian.id,
      title: 'Escapada a la montaña',
      category: 'Viajes',
      color: '#2DD4BF',
      location: 'Montseny',
      startsAt: at(10, 9),
      endsAt: at(10, 19),
      visibility: 'PRIVATE' as const,
      participants: {
        create: [
          { userId: genis.id, status: 'ACCEPTED' as const },
          { userId: pau.id, status: 'INVITED' as const },
        ],
      },
    },
  ];

  for (const data of events) {
    await prisma.event.create({ data: { ...base, ...data } });
  }

  // Group with its admins, the rest as members, and its events
  // (every member attends, and each event has its chat)
  async function createGroup(
    name: string,
    description: string,
    admins: { id: string }[],
    members: { id: string }[],
    groupEvents: {
      title: string;
      category: string;
      illustrationIndex?: number;
      color: string;
      location: string;
      startsAt: Date;
      endsAt: Date;
    }[],
  ) {
    const all = [...admins, ...members];
    const group = await prisma.group.create({
      data: {
        name,
        description,
        members: {
          create: [
            ...admins.map((u) => ({ userId: u.id, role: 'ADMIN' as const })),
            ...members.map((u) => ({ userId: u.id, role: 'MEMBER' as const })),
          ],
        },
      },
    });
    for (const data of groupEvents) {
      const event = await prisma.event.create({
        data: {
          ...base,
          ...data,
          ownerId: admins[0].id,
          groupId: group.id,
          visibility: 'GROUP',
          participants: {
            create: all.map((u) => ({
              userId: u.id,
              status: 'ACCEPTED' as const,
            })),
          },
        },
      });
      await prisma.conversation.create({
        data: {
          type: 'EVENT',
          eventId: event.id,
          participants: { create: all.map((u) => ({ userId: u.id })) },
        },
      });
    }
  }

  await createGroup(
    'Transcendence',
    'El equipo del proyecto ft_transcendence',
    [kilian],
    [genis, noemi, pau, cristhian],
    [
      {
        title: 'Tomar unas cervezas',
        category: 'Comida',
        illustrationIndex: 2,
        color: '#FB923C',
        location: 'Bar de la esquina',
        startsAt: at(2, 20),
        endsAt: at(2, 23),
      },
      {
        title: 'Sesión de estudio',
        category: 'Cultura',
        color: '#38BDF8',
        location: 'Campus 42 Barcelona',
        startsAt: at(1, 16),
        endsAt: at(1, 19),
      },
    ],
  );

  await createGroup(
    'Familia',
    'Planes en familia',
    [genis, noemi],
    [],
    [
      {
        title: 'Ver DragonBall',
        category: 'Cultura',
        illustrationIndex: 2,
        color: '#FACC15',
        location: 'Casa',
        startsAt: at(4, 21),
        endsAt: at(4, 23),
      },
    ],
  );

  console.log(
    `\nSeed OK: ${PEOPLE.length} usuarios, ${events.length + 3} eventos y 2 grupos.\n`,
  );
  console.log('Login en https://localhost:8080 (correo y contraseña):');
  for (const { username } of PEOPLE) {
    console.log(`  ${username.padEnd(10)} ${username}@test.com   ${PASSWORD}`);
  }
  console.log('\nTodos son amigos entre sí.');
  console.log('Grupo "Transcendence": Kilian (admin) y los demás (miembros).');
  console.log('Grupo "Familia": Genís y Noemi (admins).');
  console.log(
    'Invitación pendiente: Pau a "Escapada a la montaña" de Kilian.\n',
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
