import {Component, inject} from '@angular/core';
import {DialogService} from "primeng/dynamicdialog";
import {ConfirmationService, MessageService} from "primeng/api";
import {BaseList} from "@/pages/common/base-list";
import {Table, TableModule} from "primeng/table";
import {DanceClassControllerService, DanceClassWithStudentsDto, PersonDto} from "sm-swagger-client";
import {DanceClassPipe} from "@/pipes/dance-class-pipe";
import {map} from "rxjs/operators";
import {Button} from "primeng/button";
import {ConfirmDialog} from "primeng/confirmdialog";
import {IconField} from "primeng/iconfield";
import {InputIcon} from "primeng/inputicon";
import {InputText} from "primeng/inputtext";
import {Toast} from "primeng/toast";

export interface Student {
    id: number;
    firstName: string;
    lastName: string;
    email?: string;
    phoneNumber?: string;
    gender?: string;
    schoolName?: string;
    danceClassId?: number;
    danceClassName?: string;
}

@Component({
    selector: 'app-students',
    imports: [
        Button,
        ConfirmDialog,
        IconField,
        InputIcon,
        InputText,
        TableModule,
        Toast
    ],
    providers: [DialogService, MessageService, ConfirmationService, DanceClassPipe],
    templateUrl: './students.html',
    styleUrl: './students.scss',
    standalone: true
})
export class Students extends BaseList<DanceClassWithStudentsDto> {
    // personControllerService = inject(PersonControllerService);
    danceClassControllerService = inject(DanceClassControllerService);
    danceClassPipe = inject(DanceClassPipe);
    students: Array<Student>;

    constructor() {
        super();
        this.students = this.getStudentsFromDanceClasses(this.objects);
    }

    // schools: Array<SchoolWithPricesDto> = this.route.snapshot.data['schools'];
    //
    // onCreate() {
    //     const dialogRef: DynamicDialogRef | null = this.dialogService.open(EditPerson, {
    //         data: {
    //             object: signal<PersonDetailDto | undefined>(undefined),
    //             schools: this.schools,
    //             submit: new Subject<boolean>(),
    //             valid: signal<boolean>(false),
    //             tab: signal<EditTab>(EditTab.Infos),
    //             role: signal<string>('DIRECTOR')
    //         },
    //         focusOnShow: false,
    //         width: SIZE_MD,
    //         templates: {
    //             header: HeaderPerson,
    //             footer: Footer
    //         }
    //     });
    //
    //     dialogRef?.onClose.subscribe((updated: boolean) => {
    //         if (updated) {
    //             this.messageService.add({severity: 'success', summary: 'Ajout', detail: 'L\'ajout a été effectué avec succès'});
    //             this.refresh();
    //         }
    //     });
    // }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    // onEdit(person: PersonDetailDto) {
    //     const dialogRef: DynamicDialogRef | null = this.dialogService.open(EditPerson, {
    //         data: {
    //             object: signal<PersonDetailDto | undefined>(person),
    //             schools: this.schools,
    //             submit: new Subject<boolean>(),
    //             valid: signal<boolean>(false),
    //             tab: signal<EditTab>(EditTab.Infos),
    //             role: signal<string>('DIRECTOR')
    //         },
    //         focusOnShow: false,
    //         width: SIZE_MD,
    //         templates: {
    //             header: HeaderPerson,
    //             footer: Footer
    //         }
    //     });
    //
    //     dialogRef?.onClose.subscribe((updated: boolean) => {
    //         if (updated) {
    //             this.messageService.add({severity: 'success', summary: 'Mise à jour', detail: 'La mise à jour a été effectuée avec succès'});
    //             this.refresh();
    //         }
    //     });
    // }

    onDelete(student: Student) {
        this.confirmationService.confirm({
            message: `Etes-vous sûr de vouloir retirer ${student.firstName} ${student.lastName} du cours de ${student.danceClassName} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.danceClassControllerService.deleteStudent(student.danceClassId!, student.id).subscribe(() => {
                    this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                    this.refresh();
                });
            }
        });
    }

    private refresh() {
        this.danceClassControllerService.findDanceClassesAsTeacherWithStudents().pipe(
            map((danceClasses: Array<DanceClassWithStudentsDto>)=> this.getStudentsFromDanceClasses(danceClasses))
        ).subscribe((result: Array<Student>) => {
           this.students = result;
        });
    }

    /**
     * Retourne la liste des élèves à partir de la liste des cours.
     * @param danceClasses
     */
    private getStudentsFromDanceClasses(danceClasses: Array<DanceClassWithStudentsDto>): Array<Student> {
        const students: Array<Student> = new Array<Student>();
        danceClasses.forEach((danceClass: DanceClassWithStudentsDto) => {
            danceClass.students!.forEach((student: PersonDto) => {
                students.push({
                    id: student.id!,
                    firstName: student.firstName,
                    lastName: student.lastName,
                    email: student.email,
                    phoneNumber: student.phoneNumber,
                    gender: student.gender,
                    schoolName: danceClass.school ? danceClass.school.name : '',
                    danceClassId: danceClass.id,
                    danceClassName: this.danceClassPipe.transform(danceClass, 'nameLevel')
                });
            })
        });
        return students;
    }
}
