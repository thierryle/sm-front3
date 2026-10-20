import {Component, computed, inject, signal} from '@angular/core';
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {ConfirmationService, MessageService} from "primeng/api";
import {SIZE_MD} from "@/services/referentiel-service";
import {DanceClassControllerService, DanceClassWithTeachersDto} from "sm-swagger-client";
import {Button} from "primeng/button";
import {TableModule} from "primeng/table";
import {Toolbar} from "primeng/toolbar";
import {Toast} from "primeng/toast";
import {ConfirmDialog} from "primeng/confirmdialog";
import {RadioButton} from "primeng/radiobutton";
import {FormsModule} from "@angular/forms";
import {DayOfWeekPipe} from "@/pipes/day-of-week-pipe";
import {BaseList2} from "@/pages/common/base-list2";
import {DanceClassService} from "@/services/dance-class.service";
import {Select} from "primeng/select";
import {SchoolWithPricesDto} from "../../../../../projects/sm-swagger-client/src";
import {EditDanceClass} from "@/pages/common/dance-class/edit-dance-class/edit-dance-class";
import {Subject} from "rxjs";
import {Footer} from "@/pages/common/footer/footer";

@Component({
    selector: 'app-teacher-dance-classes',
    imports: [
        Button,
        TableModule,
        Toolbar,
        Toast,
        ConfirmDialog,
        RadioButton,
        FormsModule,
        DayOfWeekPipe,
        Select
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './teacher-dance-classes.html',
    styleUrl: './teacher-dance-classes.scss',
    standalone: true
})
export class TeacherDanceClasses extends BaseList2<DanceClassWithTeachersDto>{
    private danceClassControllerService = inject(DanceClassControllerService);
    private danceClassService = inject(DanceClassService);

    filteredDanceClasses = computed(() => this.filterDanceClasses(this.objects(), this.selectedSchool()));

    schoolsNames = computed(() => this.danceClassService.extractSchools(this.objects()));
    danceClassesByDay = computed(() => this.danceClassService.extractDanceClassesBySchool(this.objects(), this.schoolsNames()));

    viewMode: string = 'LIST';

    onCreate() {
        const danceClassDialogRef: DynamicDialogRef | null = this.dialogService.open(EditDanceClass, {
            header: 'Nouveau cours',
            data: {
                object: signal<DanceClassWithTeachersDto | undefined>(undefined),
                schools: this.schools,
                school: this.selectedSchool,
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false),
                role: signal<string>('TEACHER')
            },
            focusOnShow: false,
            width: SIZE_MD,
            templates: {
                footer: Footer
            }
        });

        danceClassDialogRef?.onClose.subscribe((updated: boolean) => {
            if (updated) {
                this.refresh();
            }
        });
    }

    onEdit(danceClass: DanceClassWithTeachersDto) {
        const dialogRef: DynamicDialogRef | null = this.dialogService.open(EditDanceClass, {
            header: 'Modification',
            data: {
                object: signal<DanceClassWithTeachersDto | undefined>(danceClass),
                schools: this.schools,
                school: this.selectedSchool,
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false),
                role: signal<string>('TEACHER')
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
    }

    onDelete(danceClass: DanceClassWithTeachersDto) {
        this.confirmationService.confirm({
            message: `Voulez-vous retirer de vos cours ${danceClass.name} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.danceClassControllerService.deleteAsTeacher(danceClass.id!).subscribe(() => {
                    this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                    this.refresh();
                });
            }
        });
    }

    private refresh() {
        this.danceClassControllerService.findDanceClassesAsRole('TEACHER').subscribe(updated => {
            this.objects.set(updated);
        });
    }

    private filterDanceClasses(danceClasses: Array<DanceClassWithTeachersDto>, school: SchoolWithPricesDto | undefined): Array<DanceClassWithTeachersDto> {
        if (!danceClasses || !school) {
            return [];
        }
        return danceClasses.filter(danceClass => danceClass.school!.id === school.id);
    }
}
