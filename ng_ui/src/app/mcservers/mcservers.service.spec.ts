import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { MCServersService } from './mcservers.service';
import { MCServer } from './models/mcserver';

describe('MCServersService', () => {
  let service: MCServersService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],  // If the service makes HTTP calls
      providers: [MCServersService]        // Provide the service itself
    });
    service = TestBed.inject(MCServersService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('updates and clears the direct IP on the original server card', fakeAsync(() => {
    const http = TestBed.inject(HttpTestingController);
    const hostname = 'test.example.org';
    const url = '../api/servers/' + hostname;
    let servers: MCServer[] = [];
    const subscription = service.servers$.subscribe(list => servers = list);
    http.expectOne('../api/servers/').flush([{ hostname, name: 'Test world' }]);
    tick();
    const card = servers[0];
    http.expectOne(url).flush({ hostname, online: true, ip_address: '203.0.113.7' });
    expect(card.ip_address).toBe('203.0.113.7');

    tick(10000);
    http.expectOne(url).flush({ hostname, online: true, ip_address: null });
    expect(servers[0]).toBe(card);
    expect(card.ip_address).toBeNull();
    subscription.unsubscribe();
    http.verify();
  }));
});
