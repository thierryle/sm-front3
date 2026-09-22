import { Pipe, PipeTransform } from '@angular/core';
import {EventWithStudentsDto, EventWithTeachersDto, PersonDetailDto} from "sm-swagger-client";
import {roles} from "@/services/referentiel-service";

@Pipe({
    standalone: true,
    name: 'person'
})
export class PersonPipe implements PipeTransform {
    transform(person: PersonDetailDto, field: string, schoolId?: number): string {
        switch (field) {
            case 'completeName':
                return `${person.firstName} ${person.lastName}`;
            case 'role':
                // Rôle dans l'école
                if (!schoolId) {
                    return person.role ?? '';
                }
                const schoolRelation = person.schoolRelations?.find(schoolRelation => schoolRelation.school!.id === schoolId);
                if (!schoolRelation) {
                    return '';
                }
                return roles.find(role => role.code === schoolRelation.role)?.label ?? '';
        }
        return '';
  }
}
