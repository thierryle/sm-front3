export class LocalTime {
  hour: number;
  minute: number;

  constructor(localTime: string) {
    const tokens: string[] = localTime.split(':')
    this.hour = +tokens[0];
    this.minute = +tokens[1];
  }

  public compareTo(localTime: LocalTime): number {
    if (this.hour < localTime.hour) {
      return -1;
    }
    if (this.hour > localTime.hour) {
      return 1;
    }
    if (this.minute < localTime.minute) {
      return -1;
    }
    if (this.minute > localTime.minute) {
      return 1;
    }
    return 0;
  }

  public addMinutes(minutes: number): LocalTime {
    let timeInMinutes: number = this.hour * 60 + this.minute;
    timeInMinutes += minutes;
    this.hour = Math.trunc(timeInMinutes / 60);
    this.minute = timeInMinutes % 60;
    return this;
  }

  public toString(): string {
    return this.hour + ':' + this.minute.toString().padStart(2, '0');
  }
}
