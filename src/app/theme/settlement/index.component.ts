import {AfterViewInit, Component, OnDestroy, OnInit, Injector} from '@angular/core';
import {SummaryService,ActionService} from '../../_api';
import {AuthIdentityService,HttpService} from '../../_services';
import { Validators} from '@angular/forms';
import {BaseComponent} from '../../common/commonComponent';

declare var $;
// tslint:disable-next-line:class-name
interface userData {
  id: string;
  pid: string;
  name: string;
  role: string;
  pl: string;
  pl2: string;
  pltype:string;
}

// tslint:disable-next-line:class-name
class userDataObj implements userData {
  id: string;
  pid: string;
  name: string;
  role: string;
  pl: string;
  pl2: string;
  pltype:string;
}

declare var $;

@Component({
  selector: 'app-home',
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.css'],
  providers: [SummaryService,ActionService]
})
export class SettlementComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {
  page = { start: 1, end: 5 };
  title = 'Banking';
  breadcrumb: any = [{title: 'Settlement', url: '/' }];
  uid = '';
  user: any;
  aListTotal: any;
  newTotalList : any;
  aList: userData[] = [];
  aList1Total: any;
  aList1: any[] = [];
  allList: userData[] = [];
  cItem: userData;
  isEmpty = false;
  isLoading = false;
  cUserName: string;
  pUserId: string;
  SettleUser: string;
  SettleType: string;
  errorSummary: string;
  userBalance:string;
  isSummerySubmit: boolean = false;
  isBack: boolean = false;
  isCanSettle: boolean = false;
  isCheckBox: boolean = false;
  isErrorShow: boolean = false;
  bankingDetails:any=[];
  bankingDetailSort:any=[];

  // tslint:disable-next-line:max-line-length
  constructor(
      inj: Injector,
      private service: SummaryService,
      private service1: ActionService,
      private http: HttpService,
  ) {
    super(inj);
    this.uid = this.activatedRoute.snapshot.params.uid;

    const auth = new AuthIdentityService();
    if (auth.isLoggedIn()) {
      this.user = auth.getIdentity();
    }

  }

  ngOnInit() {
    this.spinner.show();
    this.createForm();
    //this.applyFilters();
    this.bnkingdata();
  }

  ngAfterViewInit() {
  }

  ngOnDestroy() {
  }

  selectEventBystatus(type){
    console.log('Inside selectEventBystatus of of settlement component' + type);
    this.spinner.show();
    //if(Number(type)===1)
     //{
      this.service.bankingDetails().subscribe((res) => this.onSuccessAccordingstatus(res,type));
     //}
     //else{
      //this.service.bankingDetails().subscribe((res) => this.onSuccessAccordingstatus(res,type));
     //}
  }

  applyFilters() {
    this.service.plusUsers(this.uid).subscribe((res) => this.onSuccessPlus(res));
  }

  onSuccessAccordingstatus(res,type){
    this.userBalance= res.user_balance;
    this.bankingDetails=[];  
    this.bankingDetailSort=res.data;
    for (const item of this.bankingDetailSort) {
         if(item.isBlock==type){
          this.bankingDetails.push(item);  
         }
         else if(Number(type) === 2){
          this.bankingDetails.push(item);  
         }
         else{

         }
    }
    this.spinner.hide();

  }

  onSuccessPlus(res) {
    //console.log('Inside onSuccessPlus of settlement component before if');
    if (res.status !== undefined && res.status === 1) {
      if (res.cUserData !== undefined) {
        const data=this.http.stringDecryption(res.cUserData);
        this.cUserName = data.cUserName;
        this.pUserId =  data.pid;
        this.isBack =  data.isBack;
        this.isCanSettle = data.isCanSettle;
        //console.log('Inside onSuccessMinus of if statement value of data:' + JSON.stringify(data));
      }

      if (res.data !== undefined && res.data !== undefined) {
//        $('#ScrollVerticalPlus').dataTable().fnDestroy();

        this.aListTotal = this.http.stringDecryption(res.totalData);
        this.newTotalList = this.http.stringDecryption(res.newtotalData);
        //console.log('Inside onSuccessPlus of if statement value of res:' + JSON.stringify(res));
        //console.log('Inside onSuccessPlus of if statement value of res:' + JSON.stringify(this.aListTotal));
        //console.log('Inside onSuccessPlus of if statement value of res:' + JSON.stringify(this.newTotalList));
        const data: userData[] = [];
        if (res.data.length > 0) {
          const items = this.http.stringDecryption(res.data);
          //console.log('Inside onSuccessPlus of if statement value of items:' + JSON.stringify(items));
          this.aList = [];
          for (const item of items) {
            const cData: userData = new userDataObj();
            cData.id = item.uid;
            cData.pid = item.pid;
            cData.name = item.name;
            cData.role = item.role;
            cData.pl = item.pl;
            cData.pl2 = '0';
            cData.pltype = item.pl_type;
             if(item.pl!=0){
              this.aList.push(cData);
             }
             else{
              data.push(cData);
             }
          }
        } else {
          this.isEmpty = true;
        }

        this.allList = data;
        this.page.end = this.page.end + res.data.length - 1;
  //      this.loadScript();
        this.spinner.hide();
      }
    }
    //console.log('Inside onSuccessPlus of settlement component after if');
    this.service.minusUsers(this.uid).subscribe((res) => this.onSuccessMinus(res));
  }

  onSuccessMinus(res) {
    if (res.status !== undefined && res.status === 1) {
      //console.log('Inside onSuccessMinus of if statement value of data:' + JSON.stringify(res));
      if (res.cUserData !== undefined) {
        const data=this.http.stringDecryption(res.cUserData);
        this.cUserName = data.cUserName;
        this.pUserId =  data.pid;
        this.isBack =  data.isBack;
        this.isCanSettle = data.isCanSettle;
        //console.log('Inside onSuccessMinus of if statement value of data:' + JSON.stringify(data));
      }
      if (res.data !== undefined ) {
        $('#ScrollVerticalPlus').dataTable().fnDestroy();
        this.aList1Total = this.http.stringDecryption(res.totalData);
        //console.log('Inside onSuccessMinus of if statement value of this.aList1Total:' + JSON.stringify(this.aList1Total));
        const data: userData[] = [];
        if (res.data.length > 0) {
          const items = this.http.stringDecryption(res.data);
          //console.log('Inside onSuccessMinus of if statement value of items:' + JSON.stringify(items));
          this.aList1 = [];
          for (const item of items) {
            const cData: userData = new userDataObj();
            cData.id = item.uid;
            cData.name = item.name;
            cData.role = item.role;
            cData.pl = '0';
            cData.pl2 = item.pl;
            cData.pltype = item.pl_type;
            if(item.pl2!=0){
              this.aList.push(cData);
             }
             else{
              this.allList.push(cData);
             }
          }
          this.aList1 = this.aList.concat(this.allList);
        } else {
          this.isEmpty = true;
        }
        //this.allList.push(data);
        
        console.log('Inside onSuccessMinus of if statement value of aList1:' + JSON.stringify(this.aList1));
        //console.log('Inside onSuccessMinus of if statement value of this.allList:' + JSON.stringify(this.allList));
        this.page.end = this.page.end + res.data.length - 1;
        // this.loadJs.load('script' , 'assets/js/datatables.init.js');
        this.loadScript();
      }
    }
  }

  goToUserSummary(usr) {
//console.log('Inside goToUserSummary value of usr is:' + JSON.stringify(usr));
      if(usr.pltype==1){
        this.allList = [];
        this.aList=[];
        this.service.plusUsers(usr.id).subscribe((res) => this.onSuccessPlus(res));
      }
      else{
        this.allList = [];
        this.aList=[];
        this.service.minusUsers(usr.id).subscribe((res) => this.onSuccessMinus(res));
      }
  }

  goToUserSummaryBack(pid) {
    this.service.plusUsers(pid).subscribe((res) => this.onSuccessPlus(res));
    //this.service.minusUsers(pid).subscribe((res) => this.onSuccessMinus(res));
  }

  clearSettlementAdmin() {
    this.frm.reset();
    $('.clear-settlement-admin').modal('show');
    $('body').removeClass('modal-open');
  }

  clearSettlement(item, typ) {
    console.log('Inside clearSettlement of settlement component value of item is:' + JSON.stringify(item));
    this.frm.reset(); //this.userBalance = 0;
    this.isErrorShow = false; this.isCheckBox = false;
    if ( item.role === 'C' ) {
      this.isCheckBox = true;
    }

    this.isSummerySubmit = false;

    $('.clear-settlement').modal('show');
    $('body').removeClass('modal-open');

    this.SettleUser = item.name;
    let amt;
    if(item.pltype==1){
      typ = 'plus';
      amt= item.pl;
    }
    else{
      typ = 'minus';
      amt=item.pl2
    }
    this.SettleType = typ;
    this.frm.patchValue({
      amount: amt,
      tempamount: amt,
      type: this.SettleType,
      uid: item.id
    });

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
    this.frm2 = this.formBuilder.group({
      amount: ['', Validators.required],
      remark: ['', Validators.required],
      tempamount: [''],
      type: [''],
      uid: [''],
      checkbox: [''],
    });
    this.frm3 = this.formBuilder.group({
      amount: ['', Validators.required],
      remark: ['', Validators.required],
      tempamount: [''],
      type: [''],
      uid: [''],
      checkbox: [''],
    });
  }

  submitForm() {
    if (this.frm.valid && this.isSummerySubmit === false && !this.isErrorShow ) {
      const data = this.frm.value; this.isSummerySubmit = true;
      console.log('Inside submitForm of settlement component value of data:' + JSON.stringify(data));
      var encrypted= this.http.stringEncryption(data);
   const data1= {data2:encrypted};
      this.service.doSettlement(this.uid, data1).subscribe((res) => this.onSubmit(res));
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
    this.service.plusCreditReff(data,this.uid).subscribe((res) => this.oncreditReff(res));
    console.log('Inside submitFormAdmin value of data is:' + JSON.stringify(data));
  }
  oncreditReff(res){
    console.log('Inside submitFormAdmin value of data is:' + JSON.stringify(res));
    document.getElementById("close-settlement-admin").click();
    location.reload();
  }

  submitFormDeposit() {
     const data=this.frm2.value;
    this.service1.depositBalance(data).subscribe((res) => this.onSuccess(res));
  }
  submitFormWithdraw() {
    const data=this.frm3.value;
    this.service1.withdrawalBalance(data).subscribe((res) => this.onSuccess(res));
  }

  onSuccess(res) {
    if (res.status === 1) {
      this.frm2.reset();
      this.frm3.reset();
    }
  }

  onSubmitAdmin(res) {
    if (res.status === 1) {
      document.getElementById('close-settlement-admin').click();
      this.applyFilters();
    } else {
      this.isErrorShow = true;
      this.errorSummary = res.error.message;
    }
  }

  settlement(val) {
    // debugger;
    const tt: any = this.frm.get('tempamount');
    if (val.value !== '') {
      // tslint:disable-next-line:radix
      //this.userBalance = parseInt(tt.value) - parseInt(val.value);
    } else {
      // tslint:disable-next-line:radix
     // this.userBalance = parseInt(tt.value);
    }
   // if ( this.userBalance < 0 ) { this.isErrorShow = true; } else { this.isErrorShow = false; }
    this.isSummerySubmit = false;
  }



bnkingdata() {
  
  this.service.bankingDetails().subscribe((res) => this.onSuccessBanking(res));
}

onSuccessBanking(res) { 


  // alert("hello")
  this.userBalance= res.user_balance;
  this.bankingDetails = res.data;
 console.log('Inside onSuccessBanking value of this.bankingDetails:' + JSON.stringify(this.bankingDetails));
 this.spinner.hide();
  //console.log('Inside onSuccessPlus of settlement component before if');
//   if (res.status !== undefined && res.status === 1) {
//     if (res.cUserData !== undefined) {
//       const data=this.http.stringDecryption(res.cUserData);
//       this.cUserName = data.cUserName;
//       this.pUserId =  data.pid;
//       this.isBack =  data.isBack;
//       this.isCanSettle = data.isCanSettle;
//       //console.log('Inside onSuccessMinus of if statement value of data:' + JSON.stringify(data));
//     }

//     if (res.data !== undefined && res.data !== undefined) {
// //        $('#ScrollVerticalPlus').dataTable().fnDestroy();

//       this.aListTotal = this.http.stringDecryption(res.totalData);
//       this.newTotalList = this.http.stringDecryption(res.newtotalData);
    
//       const data: userData[] = [];
//       if (res.data.length > 0) {
//         const items = this.http.stringDecryption(res.data);
//         //console.log('Inside onSuccessPlus of if statement value of items:' + JSON.stringify(items));
//         this.aList = [];
//         for (const item of items) {
//           const cData: userData = new userDataObj();
//           cData.id = item.uid;
//           cData.pid = item.pid;
//           cData.name = item.name;
//           cData.role = item.role;
//           cData.pl = item.pl;
//           cData.pl2 = '0';
//           cData.pltype = item.pl_type;
//            if(item.pl!=0){
//             this.aList.push(cData);
//            }
//            else{
//             data.push(cData);
//            }
//         }
//       } else {
//         this.isEmpty = true;
//       }

//       this.allList = data;
//       this.page.end = this.page.end + res.data.length - 1;
// //      this.loadScript();
//       this.spinner.hide();
//     }
  // }
 
   
}  

  loadScript() {
    // tslint:disable-next-line:only-arrow-functions
    $(document).ready( function() {
      $('#ScrollVerticalPlus').DataTable({
        "scrollX": true,
        "destroy": true,
        "retrieve": true,
        "stateSave": true,
        "paging": false
      }); // Complex headers with column visibility Datatable
    });

  }
  getFrmData(data){
    this.uid=data.id;
  }

  get frmAmount() { return this.frm.get('amount'); }
  get frmRemark() { return this.frm.get('remark'); }

}
