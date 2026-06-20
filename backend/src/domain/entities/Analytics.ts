export class Analytics {
  public readonly id?: string;
  public readonly urlId: string;
  public readonly timestamp: Date;
  public readonly ipAddress: string;
  public readonly country: string;
  public readonly device: string;

  constructor(
    urlId: string,
    ipAddress: string,
    country: string,
    device: string,
    id?: string,
    timestamp?: Date
  ) {
    if (!urlId) {
      throw new Error("URL ID is required");
    }
    if (!ipAddress) {
      throw new Error("IP address is required");
    }

    this.urlId = urlId;
    this.ipAddress = ipAddress;
    this.country = country || "Unknown";
    this.device = device || "Unknown";
    this.id = id;
    this.timestamp = timestamp || new Date();
  }
}
