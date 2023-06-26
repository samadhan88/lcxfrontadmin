import { Component, OnInit, AfterViewInit } from '@angular/core';
import { FormControl, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute, ParamMap } from '@angular/router';
import {Location} from '@angular/common';
import { SettingService } from '../../_api/index';
import { AuthIdentityService,HttpService } from 'src/app/_services';

@Component({
  selector: 'app-newssetting',
  templateUrl: './newssetting.component.html',
  styleUrls: ['./newssetting.component.css'],
  providers: [SettingService]
})
export class NewssettingComponent implements OnInit {
  frm: FormGroup;

  title = 'create news';
  breadcrumb: any = [{title: 'Setting', url: '/' }, {title: 'Create', url: '/' }];
  constructor(private router: Router,
    private route: ActivatedRoute,
    private formBuilder: FormBuilder,
    private http: HttpService,
    private service: SettingService,
    private _location: Location) { }

  ngOnInit() {
    this.createForm();
  }
  createForm() {
    this.frm = this.formBuilder.group({
      newsdate: ['', Validators.required],
      news: ['', Validators.required],
    });
  }
  submitForm() {
    const data = this.getFormData();
    console.log('values of submitForm of news setting data:' + JSON.stringify(data));
    if (this.frm.valid) {
      // this.frm.reset();
      var encrypted= this.http.stringEncryption(data);
   const data1= {data2:encrypted};
      this.service.createNews(data1).subscribe((res) => this.onSuccess(res));
    }
  }

  getFormData() {
    const data = this.frm.value;
    return data;
  }
  onSuccess(res) {
    if (res.status === 1) {
      this.frm.reset();
      this._location.back();
    }
    
  }
  ngAfterViewInit() {
  }
  onCancel() {
    this._location.back();
  }

  get frmKey() { return this.frm.get('newsdate'); }
  get frmValue() { return this.frm.get('news'); }

}
