import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_COMMUNITY_POSTS,
  DEFAULT_METRICS,
  DEFAULT_NEWS,
  DEFAULT_PROGRAMS,
  DEFAULT_SPONSORS,
  DEFAULT_STATION_CONFIG,
} from '../data/seedData';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  CommunityPost,
  ContactMessage,
  NewsItem,
  Program,
  SongRequest,
  SongRequestStatus,
  Sponsor,
  StationConfig,
  StationMetrics,
} from '../types/radio';

function createSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

export async function fetchStationConfig(): Promise<StationConfig> {
  const path = 'stationConfig/main';
  try {
    const snap = await getDoc(doc(db, 'stationConfig', 'main'));
    if (!snap.exists()) {
      return DEFAULT_STATION_CONFIG;
    }
    return { ...DEFAULT_STATION_CONFIG, ...(snap.data() as Partial<StationConfig>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveStationConfig(config: Omit<StationConfig, 'updatedAt'>): Promise<void> {
  const path = 'stationConfig/main';
  try {
    await setDoc(doc(db, 'stationConfig', 'main'), {
      stationName: config.stationName.trim().slice(0, 100),
      slogan: config.slogan.trim().slice(0, 160),
      streamUrl: config.streamUrl.trim().slice(0, 500),
      currentTrack: (config.currentTrack ?? '').trim().slice(0, 160),
      whatsappNumber: config.whatsappNumber.trim().slice(0, 30),
      instagramUrl: (config.instagramUrl ?? '').trim().slice(0, 300),
      facebookUrl: (config.facebookUrl ?? '').trim().slice(0, 300),
      youtubeUrl: (config.youtubeUrl ?? '').trim().slice(0, 300),
      contactEmail: (config.contactEmail ?? '').trim().slice(0, 120),
      city: config.city.trim().slice(0, 100),
      aboutText: config.aboutText.trim().slice(0, 1200),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchPublicPrograms(): Promise<{ items: Program[]; fromDatabase: boolean }> {
  const path = 'programs';
  try {
    const q = query(collection(db, path), where('isActive', '==', true), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: DEFAULT_PROGRAMS, fromDatabase: false };
    }
    const items = snap.docs.map((d) => ({ ...(d.data() as Omit<Program, 'id'>), id: d.id }));
    return { items, fromDatabase: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllProgramsAdmin(): Promise<Program[]> {
  const path = 'programs';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<Program, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveProgram(
  program: Omit<Program, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<string> {
  const id = existingId && /^[a-zA-Z0-9_-]+$/.test(existingId) ? existingId : createSafeId('prog');
  const path = `programs/${id}`;
  try {
    const ref = doc(db, 'programs', id);
    if (existingId) {
      await updateDoc(ref, {
        title: program.title.trim().slice(0, 100),
        host: program.host.trim().slice(0, 100),
        description: program.description.trim().slice(0, 600),
        startTime: program.startTime,
        endTime: program.endTime,
        days: program.days.slice(0, 7),
        imageUrl: (program.imageUrl ?? '').trim().slice(0, 500),
        isActive: Boolean(program.isActive),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        title: program.title.trim().slice(0, 100),
        host: program.host.trim().slice(0, 100),
        description: program.description.trim().slice(0, 600),
        startTime: program.startTime,
        endTime: program.endTime,
        days: program.days.slice(0, 7),
        imageUrl: (program.imageUrl ?? '').trim().slice(0, 500),
        isActive: Boolean(program.isActive),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteProgram(id: string): Promise<void> {
  const path = `programs/${id}`;
  try {
    await deleteDoc(doc(db, 'programs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitSongRequest(input: {
  listenerName: string;
  city: string;
  songTitle: string;
  artist: string;
  message?: string;
}): Promise<string> {
  const id = createSafeId('req');
  const path = `songRequests/${id}`;
  try {
    await setDoc(doc(db, 'songRequests', id), {
      listenerName: input.listenerName.trim().slice(0, 80),
      city: input.city.trim().slice(0, 80),
      songTitle: input.songTitle.trim().slice(0, 120),
      artist: input.artist.trim().slice(0, 120),
      message: (input.message ?? '').trim().slice(0, 300),
      status: 'pending',
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchSongRequestsAdmin(): Promise<SongRequest[]> {
  const path = 'songRequests';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<SongRequest, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateSongRequestStatus(id: string, status: SongRequestStatus): Promise<void> {
  const path = `songRequests/${id}`;
  try {
    await updateDoc(doc(db, 'songRequests', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSongRequest(id: string): Promise<void> {
  const path = `songRequests/${id}`;
  try {
    await deleteDoc(doc(db, 'songRequests', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchApprovedCommunityPosts(): Promise<{
  items: CommunityPost[];
  fromDatabase: boolean;
}> {
  const path = 'communityPosts';
  try {
    const q = query(collection(db, path), where('status', '==', 'approved'), limit(60));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: DEFAULT_COMMUNITY_POSTS, fromDatabase: false };
    }
    const items = snap.docs.map((d) => ({ ...(d.data() as Omit<CommunityPost, 'id'>), id: d.id }));
    return { items, fromDatabase: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllCommunityPostsAdmin(): Promise<CommunityPost[]> {
  const path = 'communityPosts';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<CommunityPost, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitCommunityPost(input: {
  type: 'prayer' | 'testimony';
  authorName: string;
  city: string;
  title: string;
  content: string;
  isSpecialPrayer: boolean;
}): Promise<string> {
  const id = createSafeId('post');
  const path = `communityPosts/${id}`;
  try {
    await setDoc(doc(db, 'communityPosts', id), {
      type: input.type,
      authorName: input.authorName.trim().slice(0, 80),
      city: input.city.trim().slice(0, 80),
      title: input.title.trim().slice(0, 120),
      content: input.content.trim().slice(0, 1000),
      isSpecialPrayer: Boolean(input.isSpecialPrayer),
      status: 'pending',
      prayCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function incrementCommunityPrayCount(id: string): Promise<void> {
  const path = `communityPosts/${id}`;
  try {
    await updateDoc(doc(db, 'communityPosts', id), {
      prayCount: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function moderateCommunityPost(
  id: string,
  status: 'pending' | 'approved' | 'rejected',
): Promise<void> {
  const path = `communityPosts/${id}`;
  try {
    await updateDoc(doc(db, 'communityPosts', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCommunityPost(id: string): Promise<void> {
  const path = `communityPosts/${id}`;
  try {
    await deleteDoc(doc(db, 'communityPosts', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchPublishedNews(): Promise<{ items: NewsItem[]; fromDatabase: boolean }> {
  const path = 'news';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(30));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: DEFAULT_NEWS, fromDatabase: false };
    }
    const items = snap.docs.map((d) => ({ ...(d.data() as Omit<NewsItem, 'id'>), id: d.id }));
    return { items, fromDatabase: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllNewsAdmin(): Promise<NewsItem[]> {
  const path = 'news';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<NewsItem, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveNewsItem(
  item: Omit<NewsItem, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<string> {
  const id = existingId && /^[a-zA-Z0-9_-]+$/.test(existingId) ? existingId : createSafeId('news');
  const path = `news/${id}`;
  try {
    const ref = doc(db, 'news', id);
    if (existingId) {
      await updateDoc(ref, {
        title: item.title.trim().slice(0, 140),
        summary: item.summary.trim().slice(0, 300),
        content: item.content.trim().slice(0, 3000),
        category: item.category,
        eventDate: (item.eventDate ?? '').trim().slice(0, 40),
        imageUrl: (item.imageUrl ?? '').trim().slice(0, 500),
        published: Boolean(item.published),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        title: item.title.trim().slice(0, 140),
        summary: item.summary.trim().slice(0, 300),
        content: item.content.trim().slice(0, 3000),
        category: item.category,
        eventDate: (item.eventDate ?? '').trim().slice(0, 40),
        imageUrl: (item.imageUrl ?? '').trim().slice(0, 500),
        published: Boolean(item.published),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteNewsItem(id: string): Promise<void> {
  const path = `news/${id}`;
  try {
    await deleteDoc(doc(db, 'news', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchActiveSponsors(): Promise<{ items: Sponsor[]; fromDatabase: boolean }> {
  const path = 'sponsors';
  try {
    const q = query(collection(db, path), where('active', '==', true), limit(30));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: DEFAULT_SPONSORS, fromDatabase: false };
    }
    const items = snap.docs.map((d) => ({ ...(d.data() as Omit<Sponsor, 'id'>), id: d.id }));
    return { items, fromDatabase: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllSponsorsAdmin(): Promise<Sponsor[]> {
  const path = 'sponsors';
  try {
    const q = query(collection(db, path), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<Sponsor, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveSponsor(
  item: Omit<Sponsor, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<string> {
  const id = existingId && /^[a-zA-Z0-9_-]+$/.test(existingId) ? existingId : createSafeId('spon');
  const path = `sponsors/${id}`;
  try {
    const ref = doc(db, 'sponsors', id);
    if (existingId) {
      await updateDoc(ref, {
        companyName: item.companyName.trim().slice(0, 100),
        description: item.description.trim().slice(0, 400),
        logoUrl: (item.logoUrl ?? '').trim().slice(0, 500),
        ctaUrl: (item.ctaUrl ?? '').trim().slice(0, 500),
        whatsapp: (item.whatsapp ?? '').trim().slice(0, 30),
        tier: item.tier,
        active: Boolean(item.active),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        companyName: item.companyName.trim().slice(0, 100),
        description: item.description.trim().slice(0, 400),
        logoUrl: (item.logoUrl ?? '').trim().slice(0, 500),
        ctaUrl: (item.ctaUrl ?? '').trim().slice(0, 500),
        whatsapp: (item.whatsapp ?? '').trim().slice(0, 30),
        tier: item.tier,
        active: Boolean(item.active),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteSponsor(id: string): Promise<void> {
  const path = `sponsors/${id}`;
  try {
    await deleteDoc(doc(db, 'sponsors', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitContactMessage(input: {
  name: string;
  email: string;
  phone?: string;
  subject: ContactMessage['subject'];
  message: string;
}): Promise<string> {
  const id = createSafeId('msg');
  const path = `contactMessages/${id}`;
  try {
    await setDoc(doc(db, 'contactMessages', id), {
      name: input.name.trim().slice(0, 80),
      email: input.email.trim().slice(0, 120),
      phone: (input.phone ?? '').trim().slice(0, 30),
      subject: input.subject,
      message: input.message.trim().slice(0, 1500),
      status: 'unread',
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchContactMessagesAdmin(): Promise<ContactMessage[]> {
  const path = 'contactMessages';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<ContactMessage, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function markContactMessageRead(id: string, status: 'read' | 'unread'): Promise<void> {
  const path = `contactMessages/${id}`;
  try {
    await updateDoc(doc(db, 'contactMessages', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchMetricsAdmin(): Promise<StationMetrics> {
  const path = 'stationMetrics/summary';
  try {
    const snap = await getDoc(doc(db, 'stationMetrics', 'summary'));
    if (!snap.exists()) {
      return DEFAULT_METRICS;
    }
    return snap.data() as StationMetrics;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function trackStationMetric(
  field: 'totalPlays' | 'whatsappClicks' | 'scheduleViews',
): Promise<void> {
  try {
    await updateDoc(doc(db, 'stationMetrics', 'summary'), {
      [field]: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Telemetry increment gracefully skips if summary doc is not yet initialized by admin
  }
}

export async function seedInitialDatabaseAdmin(): Promise<void> {
  try {
    const [existingCfg, existingMetrics, existingProgs, existingNews, existingPosts, existingSponsors] =
      await Promise.all([
        getDoc(doc(db, 'stationConfig', 'main')),
        getDoc(doc(db, 'stationMetrics', 'summary')),
        getDocs(collection(db, 'programs')),
        getDocs(collection(db, 'news')),
        getDocs(collection(db, 'communityPosts')),
        getDocs(collection(db, 'sponsors')),
      ]);

    const progIds = new Set(existingProgs.docs.map((d) => d.id));
    const newsIds = new Set(existingNews.docs.map((d) => d.id));
    const postIds = new Set(existingPosts.docs.map((d) => d.id));
    const sponsorIds = new Set(existingSponsors.docs.map((d) => d.id));

    const batch = writeBatch(db);
    if (!existingCfg.exists()) {
      batch.set(doc(db, 'stationConfig', 'main'), {
        ...DEFAULT_STATION_CONFIG,
        updatedAt: serverTimestamp(),
      });
    }
    if (!existingMetrics.exists()) {
      batch.set(doc(db, 'stationMetrics', 'summary'), {
        ...DEFAULT_METRICS,
        updatedAt: serverTimestamp(),
      });
    }

    for (const prog of DEFAULT_PROGRAMS) {
      if (!progIds.has(prog.id)) {
        batch.set(doc(db, 'programs', prog.id), {
          title: prog.title,
          host: prog.host,
          description: prog.description,
          startTime: prog.startTime,
          endTime: prog.endTime,
          days: prog.days,
          imageUrl: prog.imageUrl ?? '',
          isActive: prog.isActive,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    for (const item of DEFAULT_NEWS) {
      if (!newsIds.has(item.id)) {
        batch.set(doc(db, 'news', item.id), {
          title: item.title,
          summary: item.summary,
          content: item.content,
          category: item.category,
          eventDate: item.eventDate ?? '',
          imageUrl: item.imageUrl ?? '',
          published: item.published,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    for (const post of DEFAULT_COMMUNITY_POSTS) {
      if (!postIds.has(post.id)) {
        batch.set(doc(db, 'communityPosts', post.id), {
          type: post.type,
          authorName: post.authorName,
          city: post.city,
          title: post.title,
          content: post.content,
          isSpecialPrayer: post.isSpecialPrayer,
          status: post.status,
          prayCount: post.prayCount,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    for (const sponsor of DEFAULT_SPONSORS) {
      if (!sponsorIds.has(sponsor.id)) {
        batch.set(doc(db, 'sponsors', sponsor.id), {
          companyName: sponsor.companyName,
          description: sponsor.description,
          whatsapp: sponsor.whatsapp ?? '',
          ctaUrl: sponsor.ctaUrl ?? '',
          tier: sponsor.tier,
          active: sponsor.active,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}
