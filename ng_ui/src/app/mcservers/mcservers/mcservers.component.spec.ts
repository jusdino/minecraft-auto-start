import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MCServersComponent } from './mcservers.component';
import { MCServersService } from '../mcservers.service';
import { AuthService } from '../../auth/auth.service';
import { MCServer } from '../models/mcserver';
import { of } from 'rxjs';

describe('MCServersComponent', () => {
  let component: MCServersComponent;
  let fixture: ComponentFixture<MCServersComponent>;
  let mcServersServiceMock: Partial<MCServersService>;

  beforeEach(() => {
    mcServersServiceMock = { servers$: of([]) };
    TestBed.configureTestingModule({
      imports: [MCServersComponent],
      providers: [{ provide: AuthService, useValue: {} }]
    }).overrideComponent(MCServersComponent, {
      set: { providers: [{ provide: MCServersService, useValue: mcServersServiceMock }] }
    });

    fixture = TestBed.createComponent(MCServersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  const server: MCServer = {
    hostname: 'test.example.org',
    name: 'Test world',
    description: 'Playing',
    mc_version: { name: '1.20.4', protocol: 765 },
    players: { online: 1, max: 5 },
    launch_time: 1706097600,
    status_time: 1706097600
  };

  function render(details: Partial<MCServer>): string {
    mcServersServiceMock.servers$ = of([{ ...server, ...details }]);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('mat-card').textContent;
  }

  it('shows the direct IP alongside the hostname when online', () => {
    const card = render({ online: true, ip_address: '203.0.113.7' });
    expect(card).toContain(server.name);
    expect(card).toContain(server.hostname);
    expect(card).toContain('203.0.113.7');
  });

  it('hides stale addresses while offline or waiting for details', () => {
    const ip = '203.0.113.7';
    expect(render({ online: true, ip_address: ip })).toContain(ip);
    expect(render({ online: false, ip_address: ip })).not.toContain(ip);
    expect(render({ ip_address: ip })).not.toContain(ip);
  });

  it('keeps the hostname without an IP label when resolution fails', () => {
    const card = render({ online: true, ip_address: null });
    expect(card).toContain(server.hostname);
    expect(card).not.toContain('Direct IP');
  });

  describe('isServerLaunchable', () => {
    it('should return true when server is offline and not launching', () => {
      expect(component.isServerLaunchable({ ...server, online: false, launching: false })).toBeTrue();
    });

    it('should return false before server details are loaded', () => {
      expect(component.isServerLaunchable(server)).toBeFalse();
    });

    it('should return false when server is online', () => {
      expect(component.isServerLaunchable({ ...server, online: true, launching: false })).toBeFalse();
    });

    it('should return false when server is launching', () => {
      expect(component.isServerLaunchable({ ...server, online: false, launching: true })).toBeFalse();
    });
  });
});
