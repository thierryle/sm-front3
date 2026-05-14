import { Pipe, PipeTransform } from '@angular/core';
import {DanceClassDto, DanceClassWithTeachersDto} from "sm-swagger-client";

@Pipe({
    standalone: true,
    name: 'nameLevel'
})
export class NameLevelPipe implements PipeTransform {
    transform(value: DanceClassDto | DanceClassWithTeachersDto): string {
        let result: string = value.name;
        if (value.level) {
            result += ' ' + value.level;
        }
        return result;
  }
}
