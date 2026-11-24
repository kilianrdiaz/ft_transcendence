import * as bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const PASSWORD = 'password123';
const USERNAMES = ['ana', 'ben', 'carla', 'dani'];

// Fecha relativa a hoy, para que los eventos siempre sean futuros
const at = (days: number, hour: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
};

async function main() {

  // Grupos formados solo por usuarios del seed (y grupos vacíos que quedaran de antes)
  await prisma.group.deleteMany({
    where: { members: { every: { user: { username: { in: USERNAMES } } } } },
  });

  // Repetible: borra los usuarios del seed (en cascada, sus eventos, amistades, etc.)
  await prisma.user.deleteMany({ where: { username: { in: USERNAMES } } });

  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const [ana, ben, carla, dani] = await Promise.all(
    USERNAMES.map((username) =>
      prisma.user.create({
        data: {
          username,
          email: `${username}@test.com`,
          displayName: username[0].toUpperCase() + username.slice(1),
          bio: `Hola, soy ${username}`,
          passwordHash,
        },
      }),
    ),
  );

  // Amistades: ana-ben y ana-carla son amigos; ben -> carla está pendiente; dani no tiene ninguna
  await prisma.friendship.createMany({
    data: [
      { requesterId: ana.id, addresseeId: ben.id, status: 'ACCEPTED' },
      { requesterId: carla.id, addresseeId: ana.id, status: 'ACCEPTED' },
      { requesterId: ben.id, addresseeId: carla.id, status: 'PENDING' },
    ],
  });

  const base = { allDay: false };
  const events = [
    // Eventos de ana: uno por visibilidad
    {
      ownerId: ana.id,
      title: 'Cena de equipo',
      category: 'Comida',
      color: '#FB923C',
      location: 'Centro',
      startsAt: at(1, 20),
      endsAt: at(1, 22),
      visibility: 'PUBLIC' as const,
    },
    {
      ownerId: ana.id,
      title: 'Running por el parque',
      category: 'Deporte',
      color: '#34D399',
      location: 'Parque',
      startsAt: at(2, 8),
      endsAt: at(2, 9),
      visibility: 'SHARED' as const,
    },
    {
      ownerId: ana.id,
      title: 'Cumpleaños sorpresa',
      category: 'Otros',
      color: '#EC4899',
      location: 'Casa de Ana',
      startsAt: at(3, 19),
      endsAt: at(3, 23),
      visibility: 'PRIVATE' as const,
      participants: {
        create: [{ userId: ben.id, status: 'INVITED' as const }],
      },
    },
    {
      ownerId: ana.id,
      title: 'Dentista',
      category: 'Bienestar',
      color: '#FB7185',
      startsAt: at(4, 10),
      endsAt: at(4, 11),
      visibility: 'PERSONAL' as const,
    },
    // Eventos de ben
    {
      ownerId: ben.id,
      title: 'Concierto en directo',
      category: 'Música',
      color: '#8B5CF6',
      location: 'Sala Apolo',
      startsAt: at(5, 21),
      endsAt: at(5, 23),
      visibility: 'PUBLIC' as const,
      participants: {
        create: [
          { userId: ana.id, status: 'ACCEPTED' as const },
          { userId: carla.id, status: 'DECLINED' as const },
        ],
      },
    },
    {
      ownerId: ben.id,
      title: 'Museo y café',
      category: 'Cultura',
      color: '#38BDF8',
      location: 'Museo',
      startsAt: at(6, 11),
      endsAt: at(6, 13),
      visibility: 'SHARED' as const,
    },
    // Eventos de carla y dani
    {
      ownerId: carla.id,
      title: 'Escapada de fin de semana',
      category: 'Viajes',
      color: '#2DD4BF',
      startsAt: at(7, 9),
      endsAt: at(7, 18),
      visibility: 'PRIVATE' as const,
      participants: {
        create: [{ userId: ana.id, status: 'ACCEPTED' as const }],
      },
    },
    {
      ownerId: dani.id,
      title: 'Torneo de pádel',
      category: 'Deporte',
      color: '#FACC15',
      location: 'Club',
      startsAt: at(2, 18),
      endsAt: at(2, 20),
      visibility: 'PUBLIC' as const,
    },
  ];

  for (const data of events) {
    await prisma.event.create({ data: { ...base, ...data } });
  }

  // Grupo de ejemplo: ana admin; ben y carla miembros; un entreno con todos apuntados
  const team = await prisma.group.create({
    data: {
      name: 'Equipo de fútbol',
      description: 'Entrenos y partidos del equipo',
      members: {
        create: [
          { userId: ana.id, role: 'ADMIN' },
          { userId: ben.id, role: 'MEMBER' },
          { userId: carla.id, role: 'MEMBER' },
        ],
      },
    },
  });
  const teamMembers = [ana.id, ben.id, carla.id];
  const training = await prisma.event.create({
    data: {
      ...base,
      ownerId: ana.id,
      groupId: team.id,
      visibility: 'GROUP',
      title: 'Entreno semanal',
      category: 'Deporte',
      color: '#059669',
      location: 'Campo municipal',
      startsAt: at(3, 18),
      endsAt: at(3, 20),
      participants: {
        create: teamMembers.map((userId) => ({ userId, status: 'ACCEPTED' as const })),
      },
    },
  });
  await prisma.conversation.create({
    data: {
      type: 'EVENT',
      eventId: training.id,
      participants: { create: teamMembers.map((userId) => ({ userId })) },
    },
  });

  console.log(
    `\nSeed OK: ${USERNAMES.length} usuarios, ${events.length + 1} eventos y 1 grupo.\n`,
  );
  console.log('Login en https://localhost:8080 (correo y contraseña):');
  for (const username of USERNAMES) {
    console.log(`  ${username.padEnd(6)} ${username}@test.com   ${PASSWORD}`);
  }
  console.log(
    '\nAmigos: ana-ben y ana-carla. Solicitud pendiente: ben -> carla. dani: sin amigos.\n',
  );
  console.log(
    'Grupo "Equipo de fútbol": ana (admin), ben y carla (miembros), con un entreno.\n',
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
