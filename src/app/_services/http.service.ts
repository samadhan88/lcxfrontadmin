import { Injectable } from '@angular/core';
// import { Headers, Http, Response, RequestOptions, URLSearchParams } from '@angular/http';
import {
  HttpHeaders,
  HttpClient,
  HttpResponse,
  HttpInterceptor,
  HttpParams,
} from '@angular/common/http';
import {
  Observable,
  Scheduler,
  TimeoutError,
  SchedulerLike,
  ObservableInput,
  observable,
  throwError,
} from 'rxjs';
import { AuthIdentityService, User } from './auth-identity.service';
import {
  map,
  catchError,
  tap,
  timeout,
  timeoutWith,
  delay,
} from 'rxjs/operators';

import * as CryptoJS from 'crypto-js';
import { Router } from '@angular/router';
import { ToastrService } from './toastr.service';
import { environment } from 'src/environments/environment';

declare var $, toastr;

export class HttpRequestProcessDisplay {
  loader: boolean;
  loaderMessage: string;
  responseMessage: boolean;
}

export class HttpRequestModel {
  header: string;
  url: string;
  method: string;
  params: any;
  body: any;
  headersContentType?: any;
}

export class RequestOption {
  header: string;
  url: string;
  method: string;
  params: any;
  body: any;
  headers: any;
  headersContentType?: any;
}

@Injectable()
export class HttpService {
  enableEncryption: string = 'false';
  public asList: string;

  private CryptoJSAesJson = {
    stringify: function (cipherParams) {
      var j = { ct: cipherParams.ciphertext.toString(CryptoJS.enc.Base64) };
      if (cipherParams.iv) j['iv'] = cipherParams.iv.toString();
      if (cipherParams.salt) j['s'] = cipherParams.salt.toString();
      return JSON.stringify(j);
    },
    parse: function (jsonStr) {
      var j = JSON.parse(jsonStr);
      var cipherParams = CryptoJS.lib.CipherParams.create({
        ciphertext: CryptoJS.enc.Base64.parse(j.ct),
      });
      if (j.iv) cipherParams.iv = CryptoJS.enc.Hex.parse(j.iv);
      if (j.s) cipherParams.salt = CryptoJS.enc.Hex.parse(j.s);
      return cipherParams;
    },
  };

  /* Operator Id */

  operatorId = 1;

  //  operatorId = 1;            // 7wickets theme-01
  //  operatorId = 10001;            // baji365 theme-02
  //  operatorId = 10002;            // agunbet theme-03
  //  operatorId = 10003;            // 9wickets theme-01
  //  operatorId = 10004;            // velki7 theme-01
  //  operatorId = 10005;            // maza247 theme-04
  //  operatorId = 10006;            // magic365 theme-05
  //  operatorId = 10007;            // Bajix365 theme-02
  //  operatorId = 10008;            // 0wickets theme-06


   //  operatorId = 100010;            // baazi247 theme-06
   //  operatorId = 10009;            //  pran247 theme-07


  //  operatorId = 1011;            // agunbet theme-03



  // developement
  //  operatorId = 1001;            // magic365 theme-03

// For Test
//baseUrl = 'http://18.138.99.33/mazaadminapi/public/api/';
//base1Url = 'http://18.138.99.33/mazaadminapi/public/api/';
//base2Url = 'https://api.lcx247.live/api/';
//nodeUrl = 'https://fglliveodds8443.lcx247.live/m/';
//base4Url = 'http://51.195.159.115:3000/master';

  // For production
  //baseUrl = 'https://adminapi.magic365.live/api/';
  //base1Url = 'https://adminapi.magic365.live/api/';
  //base2Url = 'https://api.lcx247.live/api/';
  //nodeUrl = 'https://fglliveodds8443.lcx247.live/m/';
  //base4Url = 'https://odds8443.magic365.live/m/';

   baseUrl = 'https://stagingadminapi.7wickets.io/api/';
  base1Url = 'https://gameapi.lcx247.live/api/';
  base2Url = 'https://gameapi.lcx247.live/api/';
  base4Url= 'http://51.195.159.115:3000/master';
  nodeUrl= ' https://7wickets.io:8443/m/';

  /* Live URL */
  // build command
  // node ./replace.build.js && ng build --prod --aot=true --output-hashing=all && node ./versioning.build.js

  display: HttpRequestProcessDisplay;

  constructor(
    private http: HttpClient,
    private router: Router,
    private _toastr: ToastrService
  ) {
    window['operatorId'] = this.operatorId;
    window['themeName'] = 'default'; // default, 1, 2, 3, 4, 5
  }

  /**
   * Before any Request.
   */
  private beforeRequest(): void {
    if (this.display.loader) {
      var message = 'Please Wait...';

      if (this.display.loaderMessage !== '') {
        message = this.display.loaderMessage;
      }
    }
  }

  /**
   * After any request.
   */
  private afterRequest(): void {
    if (this.display.loader) {
      //  mApp.unblockPage();
    }
  }

  /**
   * Request options.
   * @param options
   * @returns {RequestOptionsArgs}
   */
  private requestOptions(
    httpRequest: HttpRequestModel,
    options?: RequestOption
  ): RequestOption {
    let rData = httpRequest.body;

    let headers = {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache, no-store',
      encryption: this.enableEncryption,
      // 'language': cLang,
      // 'apiversion': '2.0',
    };

    options = new RequestOption();

    if (httpRequest.header === 'Auth') {
      try {
        let auth = new AuthIdentityService();

        if (auth.isLoggedIn()) {
          let user = auth.getIdentity();
          headers['Authorization'] = 'Bearer ' + user.token;
        } else {
          auth.logOut(this.router);
          // this._toastr.error('Your Session has been expired, please login again.', 'Logout');
        }
      } catch (e) { }
    } else {
    }

    let body = {};
    if (this.enableEncryption === 'true') {
      body = { data: this.encryptData(rData) };
    } else {
      body = rData;
    }
    options.body = body;
    options.params = httpRequest.params;
    options.method = httpRequest.method;
    options.headers = new HttpHeaders(headers);

    return options;
  }

  private encryptData(rData) {
    // tslint:disable-next-line:max-line-length
    const encrypted = CryptoJS.AES.encrypt(
      JSON.stringify(rData),
      'ca0761c0b720b9ce1c93183d8f03d854',
      { format: this.CryptoJSAesJson }
    ).toString();
    //   const key = CryptoJS.enc.Utf8.parse('ca0761c0b720b9ce1c93183d8f03d854');
    // const iv = CryptoJS.enc.Utf8.parse('9c3243c35e6cb118');
    // const data = JSON.stringify(rData);
    // const options = {keySize: 128 / 8, iv: iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7};
    // const encrypted = CryptoJS.AES.encrypt(data, key, options);
    //
    // return encrypted.toString();
    return encrypted;
  }

  stringEncryption(data: any) {
    var key = CryptoJS.enc.Hex.parse('0123456789abcdef0123456789abcdef');
    var iv = CryptoJS.enc.Hex.parse('abcdef9876543210abcdef9876543210');
    var encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), key, {
      iv: iv,
      padding: CryptoJS.pad.ZeroPadding,
    }).toString();
    return encrypted;
  }
  stringDecryption(data: any) {
    //console.log('Inside stringDecryption value of data is:' + data);
    var key = CryptoJS.enc.Hex.parse('0123456789abcdef0123456789abcdef');
    var iv = CryptoJS.enc.Hex.parse('abcdef9876543210abcdef9876543210');
    let decrypted = CryptoJS.AES.decrypt(data, key, {
      iv: iv,
      padding: CryptoJS.pad.ZeroPadding,
    }).toString(CryptoJS.enc.Utf8);
    this.asList = this.cleanString(decrypted);
    //console.log('Inside stringDecryption value of this.asList is:' + this.asList);
    const obj = JSON.parse(this.asList);
    //console.log('Inside stringDecryption value of obj is:' + JSON.stringify(obj));
    return obj;
  }

  cleanString(input) {
    //console.log('Inside cleanString value of input is:' + input);
    var output = '';
    for (var i = 0; i < input.length; i++) {
      if (input.charCodeAt(i) <= 127 && input.charCodeAt(i) > 16) {
        output += input.charAt(i);
        // console.log('I:'+ i +' input[i]:'+ input[i] + ' input.charCodeAt(i):' + input.charCodeAt(i));
      }
    }
    return output;
  }

  themeDefaultSetting(theme) {
    switch (theme) {
      case 1:
        return {
          assetsUrl: 'assets/images/',
          uploadsUrl: '',
          operatorId: '1',
          system_key: 'skysportkMDIJiLCPC',
          logo: 'assets/images/lcxlogo.png',
          logo_small: 'assets/images/lcxfavicon.ico',
          favIcon: 'assets/images/lcxfavicon.ico',
          theme_id: '1',
          systemname: 'Welcome Admin',
          isActiveSYS: -1,
          systemInActiveMsg: '',
          primaryColor: '#059796',
          themeClass: 'operator-id-1',
          apkdownloadLink: '/download/lcx247.apk',
          downloadTag: 'Royalhub',
          popupbgimage: 'assets/images/KV-pic-skyEX.png',
          rightUrl:
            'All rights reserved by 7wickets. Underage gambling is an offence.',
        };
        break;

      case 10001:
        return {
          assetsUrl: 'assets/images/',
          uploadsUrl: '',
          operatorId: '10001',
          system_key: 'RlMdtP1B37gP',
          logo: 'assets/images/new-logos/Baji365Logo.png',
          logo_small: 'assets/images/new-logos/Bajiicon.ico',
          favIcon: 'assets/images/new-logos/Bajiicon.ico',
          theme_id: '1',
          systemname: 'Welcome Admin',
          isActiveSYS: -1,
          systemInActiveMsg: '',
          primaryColor: '#059796',
          themeClass: 'operator-id-1',
          apkdownloadLink: '/download/lcx247.apk',
          downloadTag: 'Royalhub',
          popupbgimage: 'assets/images/KV-pic-baji.png',
          rightUrl:
            'All rights reserved by Baji365. Underage gambling is an offence.',
        };
        break;

      case 10002:
        return {
          assetsUrl: 'assets/images/',
          uploadsUrl: '',
          operatorId: '10002',
          system_key: 'CG1qM3Sn77HQ',
          logo: 'assets/images/new-logos/agunbetlogo.png',
          logo_small: 'assets/images/new-logos/agunbeticon.ico',
          favIcon: 'assets/images/new-logos/agunbeticon.ico',
          theme_id: '1',
          systemname: 'Welcome Admin',
          isActiveSYS: -1,
          systemInActiveMsg: '',
          primaryColor: '#059796',
          themeClass: 'operator-id-1',
          apkdownloadLink: '/download/lcx247.apk',
          downloadTag: 'Royalhub',
          popupbgimage: 'assets/images/KV-pic-agunbet.png',
          rightUrl:
            'All rights reserved by AGUNBET. Underage gambling is an offence.',
        };
        break;

      case 10003:
        return {
          assetsUrl: 'assets/images/',
          uploadsUrl: '',
          operatorId: '10003',
          system_key: 'HS8JZFLfqzml',
          logo: 'assets/images/new-logos/9wicketslogo.png',
          logo_small: 'assets/images/new-logos/9wickketsicon.ico',
          favIcon: 'assets/images/new-logos/9wickketsicon.ico',
          theme_id: '1',
          systemname: 'Welcome Admin',
          isActiveSYS: -1,
          systemInActiveMsg: '',
          primaryColor: '#059796',
          themeClass: 'operator-id-1',
          apkdownloadLink: '/download/lcx247.apk',
          downloadTag: 'Royalhub',
          popupbgimage: 'assets/images/KV-pic-skyEX.png',
          rightUrl:
            'All rights reserved by 9wickets. Underage gambling is an offence.',
        };
        break;

      case 10004:
        return {
          assetsUrl: 'assets/images/',
          uploadsUrl: '',
          operatorId: '10004',
          system_key: 'DgyZmeArRWM3',
          logo: 'assets/images/new-logos/velki-logo.png',
          logo_small: 'assets/images/new-logos/Velki.ico',
          favIcon: 'assets/images/new-logos/Velki.ico',
          theme_id: '1',
          systemname: 'Welcome Admin',
          isActiveSYS: -1,
          systemInActiveMsg: '',
          primaryColor: '#059796',
          themeClass: 'operator-id-1',
          apkdownloadLink: '/download/lcx247.apk',
          downloadTag: 'Royalhub',
          popupbgimage: 'assets/images/KV-pic-skyEX.png',
          rightUrl:
            'All rights reserved by Velki7. Underage gambling is an offence.',
        };
        break;

      case 10005:
        return {
          assetsUrl: 'assets/images/',
          uploadsUrl: '',
          operatorId: '10005',
          system_key: 'D9BCzxlvKgAA',
          logo: 'assets/images/new-logos/maza247logo.png',
          logo_small: 'assets/images/new-logos/maza247icon.ico',
          favIcon: 'assets/images/new-logos/maza247icon.ico',
          theme_id: '1',
          systemname: 'Welcome Admin',
          isActiveSYS: -1,
          systemInActiveMsg: '',
          primaryColor: '#059796',
          themeClass: 'operator-id-1',
          apkdownloadLink: '/download/lcx247.apk',
          downloadTag: 'Royalhub',
          popupbgimage: 'assets/images/KV-pic-agunbet.png',
          rightUrl:
            'All rights reserved by Maza247. Underage gambling is an offence.',
        };
        break;

      case 10006:
        return {
          assetsUrl: 'assets/images/',
          uploadsUrl: '',
          operatorId: '10006',
          system_key: 'CCn2hbB1C0VQ',
          logo: 'assets/images/new-logos/magic365logo.png',
          logo_small: 'assets/images/new-logos/Magic365Fevicon.ico',
          favIcon: 'assets/images/new-logos/Magic365Fevicon.ico',
          theme_id: '1',
          systemname: 'Welcome Admin',
          isActiveSYS: -1,
          systemInActiveMsg: '',
          primaryColor: '#059796',
          themeClass: 'operator-id-1',
          apkdownloadLink: '/download/lcx247.apk',
          downloadTag: 'Royalhub',
          popupbgimage: 'assets/images/KV-pic-agunbet.png',
          rightUrl:
            'All rights reserved by Magic365. Underage gambling is an offence.',
        };
        break;


        case 10007:
        return {
          assetsUrl: 'assets/images/',
          uploadsUrl: '',
          operatorId: '10007',
          system_key: 'LOmR3TC4DPYQ',
          logo: 'assets/images/new-logos/bajix365.png',
          logo_small: 'assets/images/new-logos/BajiX365.ico',
          favIcon: 'assets/images/new-logos/BajiX365.ico',
          theme_id: '1',
          systemname: 'Welcome Admin',
          isActiveSYS: -1,
          systemInActiveMsg: '',
          primaryColor: '#059796',
          themeClass: 'operator-id-1',
          apkdownloadLink: '/download/lcx247.apk',
          downloadTag: 'Royalhub',
          popupbgimage: 'assets/images/KV-pic-baji.png',
          rightUrl:
            'All rights reserved by Bajix365. Underage gambling is an offence.',
        };
        break;



        case 10008:
          return {
            assetsUrl: 'assets/images/',
            uploadsUrl: '',
            operatorId: '10008',
            system_key: 'N0DfWpvJCExi',
            logo: 'assets/images/new-logos/0Wickets.png',
            logo_small: 'assets/images/new-logos/0Wickets.ico',
            favIcon: 'assets/images/new-logos/0Wickets.ico',
            theme_id: '1',
            systemname: 'Welcome Admin',
            isActiveSYS: -1,
            systemInActiveMsg: '',
            primaryColor: '#059796',
            themeClass: 'operator-id-1',
            apkdownloadLink: '/download/lcx247.apk',
            downloadTag: 'Royalhub',
            popupbgimage: 'assets/images/KV-pic-bajix.webp',
            rightUrl:
              'All rights reserved by 0wickets. Underage gambling is an offence.',
          };
          break;

          case 1013:
          return {
            assetsUrl: 'assets/images/',
            uploadsUrl: '',
            operatorId: '1013',
            system_key: 'FfTYgDVn1yl1',
            logo: 'assets/images/new-logos/0Wickets.png',
            logo_small: 'assets/images/new-logos/0Wickets.ico',
            favIcon: 'assets/images/new-logos/0Wickets.ico',
            theme_id: '1',
            systemname: 'Welcome Admin',
            isActiveSYS: -1,
            systemInActiveMsg: '',
            primaryColor: '#059796',
            themeClass: 'operator-id-1',
            apkdownloadLink: '/download/lcx247.apk',
            downloadTag: 'Royalhub',
            popupbgimage: 'assets/images/KV-pic-bajix.webp',
            rightUrl:
              'All rights reserved by 0wickets. Underage gambling is an offence.',
          };
          break;


            case 10009:
              return {
                assetsUrl: 'assets/images/',
                uploadsUrl: '',
                operatorId: '10009',
                system_key: 'N0DfWpvJCExi',
                logo: 'assets/images/new-logos/bazi247logo.png',
                logo_small: 'assets/images/new-logos/bazi247icon.ico',
                favIcon: 'assets/images/new-logos/bazi247icon.ico',
                theme_id: '1',
                systemname: 'Welcome Admin',
                isActiveSYS: -1,
                systemInActiveMsg: '',
                primaryColor: '#059796',
                themeClass: 'operator-id-1',
                apkdownloadLink: '/download/lcx247.apk',
                downloadTag: 'Royalhub',
                popupbgimage: 'assets/images/KV-pic-bajix.webp',
                rightUrl:
                  'All rights reserved by Bazzi247. Underage gambling is an offence.',
              };
              break;

              case 10009:
            return {
              assetsUrl: 'assets/images/',
              uploadsUrl: '',
              operatorId: '10009',
              system_key: 'N0DfWpvJCExi',
              logo: 'assets/images/new-logos/pran247logo.png',
              logo_small: 'assets/images/new-logos/pran247icon.ico',
              favIcon: 'assets/images/new-logos/pran247icon.ico',
              theme_id: '1',
              systemname: 'Welcome Admin',
              isActiveSYS: -1,
              systemInActiveMsg: '',
              primaryColor: '#059796',
              themeClass: 'operator-id-1',
              apkdownloadLink: '/download/lcx247.apk',
              downloadTag: 'Royalhub',
              popupbgimage: 'assets/images/KV-pic-agunbet.png',
              rightUrl:
                'All rights reserved by Pran247. Underage gambling is an offence.',
            };
            break;

      case 1001:
        return {
          assetsUrl: 'assets/images/',
          uploadsUrl: '',
          operatorId: '1001',
          system_key: 'GxiM3gZQt4m7',
          logo: 'assets/images/new-logos/agunbetlogo.png',
          logo_small: 'assets/images/new-logos/agunbeticon.ico',
          favIcon: 'assets/images/new-logos/agunbeticon.ico',
          theme_id: '1',
          systemname: 'Welcome Admin',
          isActiveSYS: -1,
          systemInActiveMsg: '',
          primaryColor: '#059796',
          themeClass: 'operator-id-1',
          apkdownloadLink: '/download/lcx247.apk',
          downloadTag: 'Royalhub',
          popupbgimage: 'assets/images/KV-pic-agunbet.png',
          rightUrl:
            'All rights reserved by HappyExch. Underage gambling is an offence.',
        };
        break;
        case 1011:
        return {
          assetsUrl: 'assets/images/',
          uploadsUrl: '',
          operatorId: '1011',
          system_key: 'CumEl8nWY61f',
          logo: 'assets/images/new-logos/agunbetlogo.png',
          logo_small: 'assets/images/new-logos/agunbeticon.ico',
          favIcon: 'assets/images/new-logos/agunbeticon.ico',
          theme_id: '1',
          systemname: 'Welcome Admin',
          isActiveSYS: -1,
          systemInActiveMsg: '',
          primaryColor: '#059796',
          themeClass: 'operator-id-1',
          apkdownloadLink: '/download/lcx247.apk',
          downloadTag: 'Royalhub',
          popupbgimage: 'assets/images/KV-pic-agunbet.png',
          rightUrl:
            'All rights reserved by HappyExch. Underage gambling is an offence.',
        };
        break;

    }
  }

  init(
    httpRequest: HttpRequestModel,
    display: HttpRequestProcessDisplay
  ): Observable<any> {
    this.display = display;
    let options = this.requestOptions(httpRequest);
    //console.log('Inside http service value of url is:' + JSON.stringify(this.baseUrl + httpRequest.url));
    if (
      httpRequest.body !== undefined &&
      httpRequest.body.status !== undefined &&
      httpRequest.body.status === true
    ) {
      httpRequest.body = '';
      return this.request(httpRequest.url, options);
    }
    return this.request(this.baseUrl + httpRequest.url, options);
  }
  initMarket(
    httpRequest: HttpRequestModel,
    display: HttpRequestProcessDisplay
  ): Observable<any> {
    this.display = display;
    let options = this.requestOptions(httpRequest);
    //console.log('Inside http service value of url is:' + JSON.stringify(this.baseUrl + httpRequest.url));
    if (
      httpRequest.body !== undefined &&
      httpRequest.body.status !== undefined &&
      httpRequest.body.status === true
    ) {
      httpRequest.body = '';
      return this.request(httpRequest.url, options);
    }
    return this.request(this.base4Url + httpRequest.url, options);
  }

  initList(
    httpRequest: HttpRequestModel,
    display: HttpRequestProcessDisplay
  ): Observable<any> {
    this.display = display;
    let options = this.requestOptions(httpRequest);

    if (
      httpRequest.body !== undefined &&
      httpRequest.body.status !== undefined &&
      httpRequest.body.status === true
    ) {
      httpRequest.body = '';
      return this.request(httpRequest.url, options);
    }
    return this.request(this.base1Url + httpRequest.url, options);
  }

  initNode(
    httpRequest: HttpRequestModel,
    display: HttpRequestProcessDisplay
  ): Observable<any> {
    this.display = display;
    let options = this.requestOptions(httpRequest);

    if (
      httpRequest.body !== undefined &&
      httpRequest.body.status !== undefined &&
      httpRequest.body.status === true
    ) {
      httpRequest.body = '';
      return this.request(httpRequest.url, options);
    }
    return this.request(this.nodeUrl + httpRequest.url, options);
  }
  initMin(
    httpRequest: HttpRequestModel,
    display: HttpRequestProcessDisplay
  ): Observable<any> {
    this.display = display;
    let options = this.requestOptions(httpRequest);

    if (
      httpRequest.body !== undefined &&
      httpRequest.body.status !== undefined &&
      httpRequest.body.status === true
    ) {
      httpRequest.body = '';
      return this.request(httpRequest.url, options);
    }
    return this.request(this.base2Url + httpRequest.url, options);
  }

  initOther(
    httpRequest: HttpRequestModel,
    display: HttpRequestProcessDisplay
  ): Observable<any> {
    this.display = display;
    let options = this.requestOptions(httpRequest);

    if (
      httpRequest.body !== undefined &&
      httpRequest.body.status !== undefined &&
      httpRequest.body.status === true
    ) {
      httpRequest.body = '';
      return this.request(httpRequest.url, options);
    }
    return this.request(httpRequest.url, options);
  }

  request(url: string, option: RequestOption): Observable<any> {
    this.beforeRequest();
    let timeOutVal = 60000;
    if (url.includes('account-statement-month')) {
      timeOutVal = 120000;
    }

    return this.http.request(option.method, url, option).pipe(
      timeout(timeOutVal),
      map((response: any) => this.mapResponse(response)),
      catchError((err: any, cught: any) => this.onCatch(err, cught)),
      tap(
        (res: any) => {
          return this.onSuccess(res);
        },
        (error: any) => {
          this.onError(error);
          console.error(error);
        }
      )
    );
  }

  private mapResponse(res: string): string {
    if (res['data'] !== undefined && this.enableEncryption === 'true') {
      res['data'] = this.decryptData(res['data']);
    }
    return res;
  }

  private onRequestTimeOut(): ObservableInput<{}> {
    return [
      new Observable((observable) => {
        return observable;
      }),
    ];
  }

  /*
   * onSuccess
   * @param res
   */

  private onSuccess(res: any) {
    // console.log('Inside request of http service value of error:' +JSON.stringify(res));
    this.afterRequest();
    //debugger;
    if (res['error'] !== undefined) {
      if (
        res['error']['httpStatus'] === 503 ||
        res['error']['httpStatus'] === 444
      ) {
        let auth = new AuthIdentityService();
        auth.logOut(this.router);
        // this._toastr.error('Your Session has been expired, please login again.', 'Logout');
      }
    }

    if (res['status'] === 1) {
      if (this.display.responseMessage) {
        let msg = 'Success!';

        if (res['success']['message'] != undefined) {
          msg = res['success']['message'];
        }

        var content;
        if (
          res['error'] !== undefined &&
          res['error']['message'] !== undefined
        ) {
          this._toastr.error(res['error']['message'], 'Error');
        } else {
          console.log(
            'Inside http service value msg is:' + JSON.stringify(msg)
          );
          this._toastr.success(msg, 'success');
        }
      }
    } else if (res['api_status'] === 402 || res['code'] === 444) {
      let msg = 'Unauthorize Access!';
      if (res['error'] !== undefined && res['error']['message'] !== undefined) {
        msg = res['error']['message'];
      }
      let auth = new AuthIdentityService();
      auth.logOut(this.router);
      // this._toastr.error(msg, 'Unauthorize Access!');
    } else {
      let msg = 'Something went wrong!';
      if (res.error !== undefined) {
        msg = res.error.message;
      }
      if (this.display.responseMessage) {
        this._toastr.error(msg, 'Error');
      }
    }

    return res;
  }

  private decryptData(res: string): any {
    // tslint:disable-next-line:max-line-length
    const decrypted = JSON.parse(
      CryptoJS.AES.decrypt(res, 'ca0761c0b720b9ce1c93183d8f03d854', {
        format: this.CryptoJSAesJson,
      }).toString(CryptoJS.enc.Utf8)
    );
    return decrypted;

    //   const key = CryptoJS.enc.Utf8.parse('ca0761c0b720b9ce1c93183d8f03d854');
    // const ivv = CryptoJS.enc.Utf8.parse('9c3243c35e6cb118');
    //
    // const decrypted = CryptoJS.AES.decrypt(res, key, {keySize: 128 / 8, iv: ivv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7});
    //
    // return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
  }

  private onCatch(error: any, caught: Observable<any>): Observable<any> {
    // debugger;
    this.afterRequest();
    return throwError(error);
  }

  /**
   * onError
   * @param error
   */
  private onError(error: any) {
    // In a real world app, you might use a remote logging infrastructure

    let errMsg: string;
    // debugger;
    if (error instanceof HttpResponse) {
      const body = error;
      const err = body.status === 2 ? body : JSON.stringify(body);

      // this.displayMessage('error', err);
      // $.notify(err, 'danger');

      return throwError(err);
    } else {
      errMsg = error.message ? error.message : error.toString();
    }

    // this.displayMessage('error', errMsg);
    // $.notify(errMsg, 'danger');

    return throwError(errMsg);
  }
}
