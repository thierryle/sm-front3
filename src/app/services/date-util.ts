import {Injectable} from "@angular/core";

@Injectable({
  providedIn: 'root'
})
export class DateUtil {
    getDateAndTime(date: Date, time?: string): string {
        const result = new Date();
        result.setUTCFullYear(date.getFullYear());
        result.setUTCMonth(date.getMonth(), date.getDate());
        if (time) {
            const tokens: number[] = time.split(':').map(token => +token);
            result.setUTCHours(tokens[0], tokens[1], 0);
        } else {
            result.setUTCHours(date.getHours(), date.getMinutes());
        }
        return result.toISOString();
    }

    getTime(date: Date): string {
        return date.getHours().toString().padStart(2, '0') + ':' + date.getMinutes().toString().padStart(2, '0');
    }
}
