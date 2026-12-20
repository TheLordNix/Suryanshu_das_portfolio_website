import { generateClient } from 'aws-amplify/data';

export const getAmplifyDataClient = () => {
  return generateClient();
};