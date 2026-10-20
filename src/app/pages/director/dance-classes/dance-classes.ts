import {Component, computed, inject, signal} from '@angular/core';
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {ConfirmationService, MessageService} from "primeng/api";
import {DanceClassControllerService, DanceClassWithTeachersDto, SchoolWithPricesDto} from "sm-swagger-client";
import {Button} from "primeng/button";
import {TableModule} from "primeng/table";
import {Subject} from "rxjs";
import {SIZE_LG, SIZE_MD} from "@/services/referentiel-service";
import {Footer} from "@/pages/common/footer/footer";
import {EditDanceClass} from "@/pages/common/dance-class/edit-dance-class/edit-dance-class";
import {Toolbar} from "primeng/toolbar";
import {Select} from "primeng/select";
import {FormsModule} from "@angular/forms";
import {Toast} from "primeng/toast";
import {ConfirmDialog} from "primeng/confirmdialog";
import {DayOfWeekPipe} from "@/pipes/day-of-week-pipe";
import {DanceClassService} from "@/services/dance-class.service";
import {RadioButton} from "primeng/radiobutton";
import {DanceClassItem} from "@/pages/common/dance-class/dance-class-item/dance-class-item";
import {DanceClassStudents} from "@/pages/common/dance-class/dance-class-students/dance-class-students";
import {DanceClassStats} from "@/pages/common/dance-class/dance-class-stats/dance-class-stats";
import {BaseList2} from "@/pages/common/base-list2";

@Component({
    selector: 'app-dance-classes',
    imports: [
        Button,
        TableModule,
        Toolbar,
        Select,
        FormsModule,
        Toast,
        ConfirmDialog,
        DayOfWeekPipe,
        RadioButton,
        DanceClassItem
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './dance-classes.html',
    styleUrl: './dance-classes.scss',
    standalone: true
})
export class DanceClasses extends BaseList2<DanceClassWithTeachersDto> {
    danceClassControllerService = inject(DanceClassControllerService);
    danceClassService = inject(DanceClassService);

    filteredDanceClasses = computed(() => this.filterDanceClasses(this.objects(), this.selectedSchool()));

    rooms = computed(() => this.danceClassService.extractRooms(this.filteredDanceClasses()));
    danceClassesByDay = computed(() => this.danceClassService.extractDanceClassesByRoom(this.filteredDanceClasses(), this.rooms()));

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
                role: signal<string>('DIRECTOR')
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
                role: signal<string>('DIRECTOR')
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
            message: `Etes-vous sûr de vouloir supprimer le cours de ${danceClass.name} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.danceClassControllerService.deleteDanceClassById(danceClass.id!).subscribe(() => {
                    this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                    this.refresh();
                });
            }
        });
    }

    onViewStudents(danceClass: DanceClassWithTeachersDto) {
        this.dialogService.open(DanceClassStudents, {
            header: `Elèves du cours de ${danceClass.name}`,
            data: {
                object: signal<DanceClassWithTeachersDto>(danceClass),
            },
            focusOnShow: false,
            width: SIZE_LG,
            closable: true
        });
    }

    onStats(danceClass: DanceClassWithTeachersDto) {
        this.dialogService.open(DanceClassStats, {
            header: `Statistiques du cours de ${danceClass.name}`,
            data: {
                object: signal<DanceClassWithTeachersDto>(danceClass),
            },
            focusOnShow: false,
            width: SIZE_MD,
            closable: true
        });
    }

    private refresh() {
        this.danceClassControllerService.findDanceClassesAsRole('DIRECTOR').subscribe(updated => {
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
