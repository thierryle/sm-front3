import {Component, input} from '@angular/core';
import {Button} from "primeng/button";
import {FileUpload} from "primeng/fileupload";
import {Image} from "primeng/image";
import {ImageCroppedEvent, ImageCropperComponent} from "ngx-image-cropper";
import {FormGroup} from "@angular/forms";

@Component({
    selector: 'app-upload-image',
    imports: [
        Button,
        FileUpload,
        ImageCropperComponent,
        Image
    ],
    templateUrl: './upload-image.html',
    standalone: true,
    styleUrl: './upload-image.scss'
})
export class UploadImage {
    imageForm = input<FormGroup>();
    ratio = input<number>(1);

    croppedImage: string | undefined;

    onSelectedFiles(event: any) {
        const file: File = event.currentFiles[0];
        this.imageForm()?.patchValue({
            name: file.name,
            data: null,
            contentType: null
        });
    }

    imageCropped(event: ImageCroppedEvent) {
        this.croppedImage = event.base64!;
    }

    imageLoaded() {
        // show cropper
    }

    cropperReady() {
        // cropper ready
    }

    loadImageFailed() {
        // show message
    }

    onClear(callback: () => void) {
        callback();
        this.croppedImage = undefined;
        this.imageForm()?.reset();
    }

    /**
     * L'utilisateur valide son crop.
     */
    onValid() {
        this.imageForm()?.patchValue({
            data: this.croppedImage!.split(',')[1],
            contentType: this.croppedImage!.substring(this.croppedImage!.indexOf(':') + 1, this.croppedImage!.indexOf(';'))
        });
    }

    get validatedImage() {
        return this.imageForm()?.get('data');
    }
}
