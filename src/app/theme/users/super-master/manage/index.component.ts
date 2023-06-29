import {Component, OnInit, AfterViewInit, OnDestroy, Injector} from '@angular/core';
import {ActionService, SuperMasterService,UserDataService,SummaryService} from '../../../../_api/index';
import {AuthIdentityService,HttpService} from '../../../../_services/index';
import {BaseComponent} from '../../../../common/commonComponent';
import {Router} from '@angular/router';
import { Validators} from '@angular/forms';

declare var $, swal;
interface User {
  id: string;
  name: string;
  username: string;
  pl: string;
  plBalance: string;
  balance: string;
  pName: string;
  remark: string;
  creditRef?: string;
  avlcreditRef?: string;
  exposer?: string;
  avlBalance?: string;
  playerBalance?: string;
  isBlock: {
    text: string;
    class1: string;
    class2: string;
  };
  isLock: {
    text: string;
    class1: string;
    class2: string;
  };
  smCount: string;
  mCount: string;
  cCount: string;
}

class UserObj implements User {
  id: string;
  name: string;
  username: string;
  pl: string;
  plBalance: string;
  balance: string;
  pName: string;
  remark: string;  
  creditRef?: string;
  avlcreditRef?: string;
  isBlock: {
    text: string;
    class1: string;
    class2: string;
  };
  isLock: {
    text: string;
    class1: string;
    class2: string;
  };
  smCount: string;
  mCount: string;
  cCount: string;
}


@Component({
  selector: 'app-user',
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.css'],
  providers: [SuperMasterService, ActionService,SummaryService,UserDataService]
})

export class ManageComponent extends  BaseComponent implements OnInit, AfterViewInit, OnDestroy {

  page = { start: 1, end: 5 };
  user: any;
  aList: User[] = [];
  userData: any;
  cItem: User;
  placeId:any;
  uid = '';
  isEmpty = false;
  isLoading = false;
  dataTableId = 'DataTables_sm';
  title = 'Hyper';
  SettleUser: string;
  SettleType: string;
  errorSummary: string;
  isSummerySubmit: boolean = false;
  isErrorShow: boolean = false;
  userBalance:number = 0;
  isCheckBox: boolean = false;
  createUrl = '/users/super-master/create';
  breadcrumb: any = [{title: 'Super Master', url: '/' }, {title: 'Manage', url: '/' }];
  balance_data:any;

  constructor(
      inj: Injector,
      private service: SuperMasterService,
      private userdata:UserDataService,
      private route: Router,
      private service1: SummaryService,
      private service2: ActionService,
      private http: HttpService,
      // tslint:disable-next-line:variable-name
  ) {
    super(inj);
    const auth = new AuthIdentityService();

    if (auth.isLoggedIn()) {
      this.user = auth.getIdentity();
      console.log('Inside constructor of super value of this.user:' + this.user.role);
      // tslint:disable-next-line:triple-equals
      if ( this.user.role == 'M1' && this.user.role == 'SV' ) {
        this.back();
      }
      else if(this.user.role == 'SM6'){
        console.log('Inside else if condition of super master component');
        this.route.navigate(['/users/master']);
      }
      else if(this.user.role == 'M1'){
        console.log('Inside else if condition of super master component');
        this.route.navigate(['/users/client']);
      }
      else{
  
      }
    }
    
    this.createForm();
  }

  ngOnInit() {
    this.spinner.show();
    //this.getUserData();
    
  }

  ngAfterViewInit() {
    this.applyFilters();
  }

  ngOnDestroy() {
    window.localStorage.removeItem(this.dataTableId);
  }
  selectEventBystatus(type){
    if(Number(type)===1)
     {
      this.service.manage().subscribe((res) => this.onSuccess(res));
     }
     else{
      this.service.manage().subscribe((res) => this.onSuccessAccordingstatus(res,type));
     }
  }

  async getUserData() {
    await this.userdata.getUserData().subscribe(
        // tslint:disable-next-line:no-shadowed-variable
        (data) => {
            this.onSuccessUserData(data);
        },
        error => {
            // this.toaster.error('Error in Get User Data Api !!', 'Something want wrong..!');
        });
}

onSuccessUserData(response) {
  if (response.status !== undefined) {
      if (response.status === 1) {
          const data= this.http.stringDecryption(response.data);
          this.userData = data;
      
          console.log('Inside super component value of this.userData:' + JSON.stringify(this.userData));
      }
  }
}

  createForm() {
    this.frm = this.formBuilder.group({
      amount: ['', Validators.required],
      remark: ['', Validators.required],
      tempamount: [''],
      type: [''],
      uid: [''],
      checkbox: [''],
    });
  }

  applyFilters() {
    this.service.manage().subscribe((res) => this.onSuccess(res));
  }

  onSuccess(res) {

    if (res.status !== undefined && res.status === 1) {
      if (res.data !== undefined && res.data !== undefined) {
        $('#DataTables_sm').dataTable().fnDestroy();
        const data: User[] = [];

        this.balance_data = res.user_transction; 
        if (res.data.length > 0) {
          const items = this.http.stringDecryption(res.data); 
          this.aList = [];
          
          for (const item of items) {
            const cData: User = new UserObj();

            cData.id = item.id;
            cData.name = item.name;
            cData.username = item.username;
            cData.pl = item.pl;
            cData.plBalance = item.pl_balance;
            cData.balance = item.balance;
            cData.remark = item.remark;
            cData.pName = item.pName;
            cData.smCount = item.smCount;
            cData.mCount = item.mCount;
            cData.cCount = item.cCount;
            cData.creditRef = item.cr_referance;
            cData.avlcreditRef = item.avl_credit_ref;
            cData.exposer = item.expose;
            cData.avlBalance = item.avl_balance;
            cData.playerBalance = item.player_balance;
            cData.isBlock = {
              text: item.isBlock === 1 ? 'User Unblock' : 'User Block',
              class1: item.isBlock === 1 ? 'text-success' : 'text-danger',
              class2: item.isBlock === 1 ? 'mdi-check' : 'mdi-close'
            };
            cData.isLock = {
              text: item.isLock === 1 ? 'USer Bet Unlock' : 'User Bet Lock',
              class1: item.isLock === 1 ? 'success' : 'danger',
              class2: item.isLock === 1 ? 'mdi-toggle-switch' : 'mdi-toggle-switch-off'
            };

            if(1 === item.isBlock){
              data.push(cData);
            }
          }
        } else {
          this.isEmpty = true;
        }

        this.aList = data;
        //console.log('Inside onSuccess value of this.aList:' + JSON.stringify(this.aList));
        this.page.end = this.page.end + res.data.length - 1;
        // this.loadJs.load('script' , 'assets/js/datatables.init.js');
        this.loadScript();
      }
      this.spinner.hide();
    } else {
      this.spinner.hide();
    }
  }
  onSuccessAccordingstatus(res,statusId) {

    if (res.status !== undefined && res.status === 1) {
      const data= this.http.stringDecryption(res.data);
      if (data !== undefined && data !== undefined) {
        $('#DataTables_sm').dataTable().fnDestroy();
        const items = data;
        const data1: User[] = [];

        if (items.length > 0) {

          this.aList = [];
          for (const item of items) {
            const cData: User = new UserObj();

            cData.id = item.id;
            cData.name = item.name;
            cData.username = item.username;
            cData.pl = item.pl;
            cData.plBalance = item.pl_balance;
            cData.balance = item.balance;
            cData.remark = item.remark;
            cData.pName = item.pName;
            cData.smCount = item.smCount;
            cData.mCount = item.mCount;
            cData.cCount = item.cCount;
            cData.isBlock = {
              text: item.isBlock === 1 ? 'User Unblock' : 'User Block',
              class1: item.isBlock === 1 ? 'text-success' : 'text-danger',
              class2: item.isBlock === 1 ? 'mdi-check' : 'mdi-close'
            };
            cData.isLock = {
              text: item.isLock === 1 ? 'USer Bet Unlock' : 'User Bet Lock',
              class1: item.isLock === 1 ? 'success' : 'danger',
              class2: item.isLock === 1 ? 'mdi-toggle-switch' : 'mdi-toggle-switch-off'
            };
            if(Number(statusId) === item.isBlock){
              data1.push(cData);
            }
            else if(Number(statusId) === 2){
              data1.push(cData);
            }
            else {}
            
          }
        } else {
          this.isEmpty = true;
        }

        this.aList = data1;
        console.log('Inside onSuccessAccordingstatus value of this.aList:' + JSON.stringify(this.aList));
        this.page.end = this.page.end + items.length - 1;
        // this.loadJs.load('script' , 'assets/js/datatables.init.js');
        this.loadScript();
      }
      this.spinner.hide();
    } else {
      this.spinner.hide();
    }
  }
  clearSettlement(item) {
//    console.log('Inside clearSettlement of settlement component value of item is:' + JSON.stringify(item));
    this.frm.reset(); this.userBalance = 0;
    this.isErrorShow = false; this.isCheckBox = false;
    if ( item.role === 'C' ) {
      this.isCheckBox = true;
    }

    this.isSummerySubmit = false;
    $('.clear-settlement-admin').modal('show');
    $('body').removeClass('modal-open');

    this.SettleUser = item.name;
    let amt;
    let typ;
    this.uid=item.id;
    if(item.plBalance > 0){
      typ = 'plus';
      amt= item.plBalance;
    }
    else{
      typ = 'minus';
      amt=item.plBalance;
      amt= amt * -1;
    }
    this.SettleType = typ;
    this.frm.patchValue({
      amount: amt,
      tempamount: amt,
      type: this.SettleType,
      uid: item.id
    });

  }

  submitForm() {
    if (this.frm.valid && this.isSummerySubmit === false && !this.isErrorShow ) {
      const data = this.frm.value; this.isSummerySubmit = true;
      console.log('Inside submitForm of settlement component value of data:' + JSON.stringify(data));
      var encrypted= this.http.stringEncryption(data);
   const data1= {data2:encrypted};
      this.service1.doSettlement(this.uid, data1).subscribe((res) => this.onSubmit(res));
    }
  }
  onSubmit(res) {
    if (res.status === 1) {
      document.getElementById('close-settlement').click();
      this.applyFilters();
    } else {
      this.isErrorShow = true;
      this.errorSummary = res.error.message;
    }
  }
  submitFormAdmin(){
    const data= this.frm.value;
    this.service1.plusCreditReff(data,this.uid).subscribe((res) => this.oncreditReff(res));
    console.log('Inside submitFormAdmin value of data is:' + JSON.stringify(data));
  }
  oncreditReff(res){
    document.getElementById("close-settlement-admin").click();
    location.reload();
    console.log('Inside submitFormAdmin value of data is:' + JSON.stringify(res));
  }
  loadScript() {
    // tslint:disable-next-line:only-arrow-functions
    $(document).ready( function() {
      $('#DataTables_sm').DataTable({
        "scrollX": true,
        "destroy": true,
        "retrieve": true,
        "stateSave": true,
        "language": {
          "paginate": {
            "previous": "<i class='mdi mdi-chevron-left'>",
            "next": "<i class='mdi mdi-chevron-right'>"
          }
        },
        "drawCallback": function drawCallback() {
          $('.dataTables_paginate > .pagination').addClass('pagination-rounded');
        }
      }); // Complex headers with column visibility Datatable
    });

  }

  doStatusUpdate(uid, typ) {
    swal.fire({
      title: 'Are you sure to change this status ?',
      // text: 'Are you sure to logout?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: 'green',
      cancelButtonColor: 'red',
      confirmButtonText: 'confirm'
    }).then((result) => {
      if (result.value) {
        if ( typ === 1 ) {
          this.service2.doBlockUnblock(uid).subscribe((res) => this.onSuccessStatusUpdate(res));
        } else {
          this.service2.doLockUnlock(uid).subscribe((res) => this.onSuccessStatusUpdate(res));
        }
      }
    });
  }

  doStatusDelete(uid) {
    swal.fire({
      title: 'Are you sure to delete ?',
      // text: 'Are you sure to logout?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: 'green',
      cancelButtonColor: 'red',
      confirmButtonText: 'confirm'
    }).then((result) => {
      if (result.value) {
        this.service2.doDelete(uid).subscribe((res) => this.onSuccessStatusUpdate(res));
      }
    });
  }

  onSuccessStatusUpdate(res) {
    if (res.status === 1) {
      this.applyFilters();
    }
  }
  getFrmData(data){
    this.uid=data.id;
  }
  onScroll(ev) {
    console.log("scrolled down!!", ev);
    }
    get frmAmount() { return this.frm.get('amount'); }
    get frmRemark() { return this.frm.get('remark'); }

}


