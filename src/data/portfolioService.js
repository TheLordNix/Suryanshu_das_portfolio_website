
import { getAmplifyDataClient } from './amplifyClient';
import { portfolioData } from './portfolioData';

const PROFILE_ID = 'main-profile';

const COLLECTION_MODELS = {
  projects: 'Project',
  experiences: 'Experience',
  education: 'Education',
  skills: 'Skill',
};

function checkResult(result, operation) {
  if (result.errors?.length) {
    throw new Error(
      `${operation} failed: ${result.errors.map(error => error.message).join('; ')}`
    );
  }

  return result.data;
}

async function listAll(model, authMode) {
  const records = [];
  let nextToken = null;

  do {
    const result = await model.list({
      authMode,
      ...(nextToken ? { nextToken } : {}),
    });

    records.push(...checkResult(result, 'Fetching records'));
    nextToken = result.nextToken;
  } while (nextToken);

  return records;
}

// Public portfolio read.

export async function fetchPortfolio(authMode = 'apiKey') {
  const client = getAmplifyDataClient();

  const [profiles, projects, experiences, education, skills] =
    await Promise.all([
      listAll(client.models.Profile, authMode),
      listAll(client.models.Project, authMode),
      listAll(client.models.Experience, authMode),
      listAll(client.models.Education, authMode),
      listAll(client.models.Skill, authMode),
    ]);

  const cloudProfile = profiles.find(item => item.id === PROFILE_ID);

  let storedSocialLinks = [];

  if (cloudProfile?.socialLinks) {
    try {
      storedSocialLinks =
        typeof cloudProfile.socialLinks === 'string'
          ? JSON.parse(cloudProfile.socialLinks)
          : cloudProfile.socialLinks;
    } catch {
      storedSocialLinks = [];
    }
  }

  const profile = cloudProfile
    ? {
        ...cloudProfile,
        socialLinks: storedSocialLinks.map(link => ({
          ...link,
          image: portfolioData.profile.socialLinks.find(
            localLink => localLink.label === link.label
          )?.image,
        })),
      }
    : null;

  return {
    profile,
    projects,
    experiences,
    education,
    skills,
  };
}

// Administrator profile save.

export async function saveCloudProfile(profile) {
  const client = getAmplifyDataClient();
  const model = client.models.Profile;

  const existing = checkResult(
    await model.get(
      { id: PROFILE_ID },
      { authMode: 'userPool' }
    ),
    'Checking profile'
  );

  const record = {
    ...profile,
    id: PROFILE_ID,
    socialLinks: JSON.stringify(
      (profile.socialLinks || []).map(({ label, url }) => ({
        label,
        url,
      }))
    ),
  };

  const result = existing
    ? await model.update(record, { authMode: 'userPool' })
    : await model.create(record, { authMode: 'userPool' });

  return checkResult(result, 'Saving profile');
}

// Administrator collection save.

const ITEM_FIELDS = {
  projects: [
    'id', 'title', 'url', 'points', 'image', 'imageAlt',
  ],
  experiences: [
    'id', 'type', 'title', 'organization', 'description',
    'documentUrl', 'image', 'imageAlt',
  ],
  education: [
    'id', 'title', 'details', 'image', 'imageAlt',
  ],
  skills: [
    'id', 'name', 'category',
  ],
};

export async function saveCloudItem(collection, item) {
  const allowedFields = ITEM_FIELDS[collection];

  if (!allowedFields) {
    throw new Error(`Unknown portfolio collection: ${collection}`);
  }

  // Only send fields defined in the corresponding AWS model.
  const record = Object.fromEntries(
    allowedFields
      .filter(field => item[field] !== undefined)
      .map(field => [field, item[field]])
  );

  if (!record.id) {
    throw new Error(`Missing ID for ${collection} entry`);
  }

  const client = getAmplifyDataClient();
  const modelName = COLLECTION_MODELS[collection];
  const model = client.models[modelName];

  const existing = checkResult(
    await model.get(
      { id: record.id },
      { authMode: 'userPool' }
    ),
    'Checking existing entry'
  );

  const result = existing
    ? await model.update(record, { authMode: 'userPool' })
    : await model.create(record, { authMode: 'userPool' });

  return checkResult(result, 'Saving portfolio entry');
}


// Administrator collection delete.
export async function deleteCloudItem(collection, id) {
  const modelName = COLLECTION_MODELS[collection];

  if (!modelName) {
    throw new Error(`Unknown portfolio collection: ${collection}`);
  }

  const client = getAmplifyDataClient();

  const result = await client.models[modelName].delete(
    { id },
    { authMode: 'userPool' }
  );

  return checkResult(result, 'Deleting portfolio entry');
}


export async function migrateDefaultPortfolio() {
  const report = {
    profile: false,
    projects: 0,
    experiences: 0,
    education: 0,
    skills: 0,
  };

  // Migrate the profile
  await saveCloudProfile(portfolioData.profile);
  report.profile = true;

  // Migrate all collections, preserving their original IDs
  for (const collection of [
    'projects',
    'experiences',
    'education',
    'skills',
  ]) {
    const items = portfolioData[collection] || [];

    for (const item of items) {
        await saveCloudItem(collection, item);
      report[collection]++;
    }
  }

  return report;
}
