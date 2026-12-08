/**
 * @fileoverview unit tests for the ConsentService.
 *
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *       http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import {TestBed} from '@angular/core/testing';

import {ConsentStatus} from '../models/consent';
import {ConsentService} from './consent.service';
import {EcommerceEventsService} from './ecommerce-events.service';

describe('ConsentService', () => {
  let service: ConsentService;
  let eventsService: EcommerceEventsService;
  let mockGtag: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockGtag = vi.fn();
    (window as Window & {dataLayer?: unknown[]}).dataLayer = [];

    TestBed.configureTestingModule({
      providers: [{provide: 'gtag', useValue: mockGtag}],
    });
    eventsService = TestBed.inject(EcommerceEventsService);
    service = TestBed.inject(ConsentService);
  });

  it('should be created and log initial consent state', () => {
    expect(service).toBeTruthy();
    expect(eventsService.events.length).toBeGreaterThan(0);
    expect(eventsService.events[0]).toContain('consent_default');
  });

  it('should update gtag consent, log to event stream, and push consent_update', () => {
    const granted = {
      ad_storage: ConsentStatus.GRANTED,
      ad_user_data: ConsentStatus.GRANTED,
      ad_personalization: ConsentStatus.GRANTED,
      analytics_storage: ConsentStatus.GRANTED,
    };
    service.setCurrentConsent(granted);

    expect(mockGtag).toHaveBeenCalledWith('consent', 'update', granted);
    expect(eventsService.events[0]).toContain('consent_update');
    const dl = (window as Window & {dataLayer?: Array<Record<string, unknown>>}).dataLayer || [];
    expect(dl.some((e) => e['event'] === 'consent_update' && e['ad_storage'] === 'granted')).toBe(true);
  });
});
