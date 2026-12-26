export interface Launch {
  id: string;
  name: string;
  net: string;
  windowStart: string | null;
  windowEnd: string | null;
  statusId: number;
  statusName: string;
  statusAbbrev: string;
  statusDescription: string;
  agency: string;
  agencyType: string;
  rocket: string;
  rocketFamily: string;
  missionName: string;
  missionDescription: string;
  missionType: string;
  orbit: string;
  padName: string;
  locationName: string;
  latitude: number | null;
  longitude: number | null;
  image: string | null;
  probability: number | null;
  webcastLive: boolean;
}
