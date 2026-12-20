
import { a, defineData, type ClientSchema } from '@aws-amplify/backend';

const schema = a.schema({
  Profile: a.model({
    id: a.id().required(),
    name: a.string(),
    displayName: a.string(),
    nativeName: a.string(),
    headline: a.string(),
    description: a.string(),
    photo: a.string(),

    about: a.string().array(),
    coding: a.string().array(),
    hobbies: a.string().array(),
    languages: a.string().array(),

    email: a.string(),
    phone: a.string(),
    resumeUrl: a.string(),
    socialLinks: a.json(),
  }).authorization(allow => [
    allow.publicApiKey().to(['read']),
    allow.groups(['ADMINS']).to(['create', 'read', 'update', 'delete']),
  ]),

  Project: a.model({
    id: a.id().required(),
    title: a.string().required(),
    url: a.string(),
    points: a.string().array(),
    image: a.string(),
    imageAlt: a.string(),
  }).authorization(allow => [
    allow.publicApiKey().to(['read']),
    allow.groups(['ADMINS']).to(['create', 'read', 'update', 'delete']),
  ]),

  Experience: a.model({
    id: a.id().required(),
    type: a.string(),
    title: a.string().required(),
    organization: a.string(),
    description: a.string(),
    documentUrl: a.string(),
    image: a.string(),
    imageAlt: a.string(),
  }).authorization(allow => [
    allow.publicApiKey().to(['read']),
    allow.groups(['ADMINS']).to(['create', 'read', 'update', 'delete']),
  ]),

  Education: a.model({
    id: a.id().required(),
    title: a.string().required(),
    details: a.string().array(),
    image: a.string(),
    imageAlt: a.string(),
  }).authorization(allow => [
    allow.publicApiKey().to(['read']),
    allow.groups(['ADMINS']).to(['create', 'read', 'update', 'delete']),
  ]),

  Skill: a.model({
    id: a.id().required(),
    name: a.string().required(),
    category: a.string(),
  }).authorization(allow => [
    allow.publicApiKey().to(['read']),
    allow.groups(['ADMINS']).to(['create', 'read', 'update', 'delete']),
  ]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
    apiKeyAuthorizationMode: {
      expiresInDays: 365,
    },
  },
});
