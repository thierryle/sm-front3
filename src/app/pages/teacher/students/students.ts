import {Component, computed, effect, inject, signal} from '@angular/core';
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {ConfirmationService, MessageService} from "primeng/api";
import {Table, TableModule} from "primeng/table";
import {
    DanceClassControllerService,
    DanceClassWithStudentsDto,
    PersonControllerService,
    PersonDetailDto,
    PersonDto,
    SchoolWithPricesDto
} from "sm-swagger-client";
import {Button} from "primeng/button";
import {ConfirmDialog} from "primeng/confirmdialog";
import {IconField} from "primeng/iconfield";
import {InputIcon} from "primeng/inputicon";
import {InputText} from "primeng/inputtext";
import {Toast} from "primeng/toast";
import {Select} from "primeng/select";
import {Toolbar} from "primeng/toolbar";
import {FormsModule} from "@angular/forms";
import {BaseList2} from "@/pages/common/base-list2";
import {DanceClass2Pipe} from "@/pipes/dance-class2-pipe";
import {Subject} from "rxjs";
import {SIZE_MD} from "@/services/referentiel-service";
import {EditStudent} from "@/pages/common/person/edit-student/edit-student";
import {Footer} from "@/pages/common/footer/footer";
import {SendMail} from "@/pages/common/send-mail/send-mail";

@Component({
    selector: 'app-students',
    imports: [
        Button,
        ConfirmDialog,
        IconField,
        InputIcon,
        InputText,
        TableModule,
        Toast,
        Select,
        Toolbar,
        FormsModule,
        DanceClass2Pipe
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './students.html',
    styleUrl: './students.scss',
    standalone: true
})
export class Students extends BaseList2<DanceClassWithStudentsDto> {
    private personControllerService = inject(PersonControllerService);
    private danceClassControllerService = inject(DanceClassControllerService);

    selectedDanceClass = signal<DanceClassWithStudentsDto | undefined>(undefined);
    filteredDanceClasses = signal<Array<DanceClassWithStudentsDto>>([]);
    filteredStudents = computed(() => this.filterObjects(this.objects(), this.selectedSchool(), this.selectedDanceClass()));

    selectedStudents = signal<PersonDetailDto[]>([]);
    hasSelected = computed(() => this.selectedStudents().length > 0);

    constructor() {
        super();
        effect(() => {
            this.selectedDanceClass.set(undefined);
            this.filteredDanceClasses.set(this.filterDanceClass(this.objects(), this.selectedSchool()));
        });
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    onEdit(person: PersonDto) {
        const personDanceClasses: Array<DanceClassWithStudentsDto> = this.objects().filter((danceClass: DanceClassWithStudentsDto) => danceClass.students!.some(student => student.id! === person.id!));

        this.personControllerService.findPersonById(person.id!).subscribe((personDetail: PersonDetailDto) => {
            const dialogRef: DynamicDialogRef | null = this.dialogService.open(EditStudent, {
                header: `${person.firstName} ${person.lastName}`,
                data: {
                    object: signal<PersonDetailDto | undefined>(personDetail),
                    schools: this.schools,
                    allDanceClasses: this.objects,
                    personDanceClasses: signal<Array<DanceClassWithStudentsDto>>(personDanceClasses),
                    submit: new Subject<boolean>(),
                    valid: signal<boolean>(false)
                },
                focusOnShow: false,
                width: SIZE_MD,
                templates: {
                    footer: Footer
                }
            });

            dialogRef?.onClose.subscribe((updated: boolean) => {
                if (updated) {
                    this.messageService.add({severity: 'success', summary: 'Mise à jour', detail: 'La mise à jour a été effectuée avec succès'});
                    this.refresh();
                }
            });
        });
    }

    onSendMail() {
        if (this.selectedStudents().length > 0) {
            const emails: Array<string> = this.selectedStudents().filter(member => member.email).map(member => member.email!);
            const dialogRef: DynamicDialogRef | null = this.dialogService.open(SendMail, {
                data: {
                    object: signal<Array<string> | undefined>(emails),
                    submit: new Subject<boolean>(),
                    valid: signal<boolean>(false)
                },
                focusOnShow: false,
                width: SIZE_MD,
                templates: {
                    footer: Footer
                }
            });

            dialogRef?.onClose.subscribe((sent: boolean) => {
                if (sent) {
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Envoi',
                        detail: 'Le mail a été envoyé avec succès'
                    });
                }
            });
        }
    }

    private refresh() {
        this.danceClassControllerService.findDanceClassesAsTeacherWithStudents().subscribe(updated => {
            this.objects.set(updated);
        });
    }

    private filterDanceClass(danceClasses: Array<DanceClassWithStudentsDto>, school: SchoolWithPricesDto | undefined): Array<DanceClassWithStudentsDto> {
        if (!danceClasses || !school) {
            return [];
        }
        return danceClasses.filter(danceClass => danceClass.school!.id === school.id);
    }

    private filterObjects(danceClasses: Array<DanceClassWithStudentsDto>, school: SchoolWithPricesDto | undefined, selectedDanceClass: DanceClassWithStudentsDto | undefined): Array<PersonDto> {
        if (!danceClasses || !school) {
            return [];
        }
        const students: Map<number, PersonDto> = new Map();
        danceClasses.forEach(danceClass => {
            if (danceClass.school!.id === school!.id && (!selectedDanceClass || danceClass.id === selectedDanceClass.id)) {
                danceClass.students!.forEach(student => students.set(student.id!, student))
            }
        });
        return Array.from(students.values());
    }
}
