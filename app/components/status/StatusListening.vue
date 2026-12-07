<script setup lang="ts">
import { reactive } from "vue";
import StatusCard from "~/components/status/StatusCard.vue";
import { useNow } from "~/composables/use-now";
import { useStatusFeed } from "~/composables/use-status-feed";
import type { ListeningStatus } from "~/types/api";
import { formatAgo } from "~/utils/format";

const { data, state, refresh } = useStatusFeed<ListeningStatus>(
  "status-listening",
  "/api/status/listening",
  60
);
const now = useNow(30_000);

// 加载失败的封面回落到占位
const broken = reactive(new Set<string>());
const showCover = (src: string | null): src is string => Boolean(src && !broken.has(src));
</script>

<template>
  <StatusCard
    icon="lucide:headphones"
    title="正在听"
    :state="state"
    fail-text="连不上 ListenBrainz，稍后再试"
    :empty="!data?.now"
    empty-text="最近没有听歌记录"
    @retry="refresh"
  >
    <template #end>
      <a v-if="data" class="end" :href="data.profileUrl" target="_blank" rel="noopener">
        在 ListenBrainz 查看 ↗
      </a>
    </template>
    <template #skeleton>
      <div class="now">
        <span class="skeleton" style="width: 88px; height: 88px; border-radius: var(--radius-sm)" />
        <div class="sk-row">
          <span class="skeleton" style="width: 70%; height: 18px" />
          <span class="skeleton" style="width: 50%" />
          <span class="skeleton" style="width: 25%; height: 12px" />
        </div>
      </div>
    </template>
    <template v-if="data?.now">
      <div class="now">
        <img
          v-if="showCover(data.now.cover)"
          class="lb-cover"
          :src="data.now.cover"
          alt=""
          width="88"
          height="88"
          @error="broken.add(data.now.cover)"
        />
        <span v-else class="lb-cover" role="img" aria-label="暂无封面">
          <Icon name="lucide:music-2" class="icon" />
        </span>
        <div class="min-w-0">
          <div class="song ellipsis">{{ data.now.title }}</div>
          <div class="by ellipsis">
            {{ data.now.artist }}<template v-if="data.now.album"> · {{ data.now.album }}</template>
          </div>
          <div class="now-foot">
            <div v-if="data.now.playing" class="when playing">
              <span class="eq" aria-hidden="true"><i /><i /><i /></span>正在播放
            </div>
            <div v-else-if="data.now.at" class="when">{{ formatAgo(data.now.at, now) }}</div>
            <a
              class="ne-link ne-link--text"
              :href="data.now.neteaseUrl"
              target="_blank"
              rel="noopener"
              :title="data.now.neteaseMatched ? '在网易云音乐打开' : '在网易云音乐搜索'"
            >
              <Icon name="simple-icons:neteasecloudmusic" aria-hidden="true" />
              {{ data.now.neteaseMatched ? "网易云" : "去网易云搜" }}
            </a>
          </div>
        </div>
      </div>
      <ol v-if="data.recent.length" class="tracks" aria-label="最近播放">
        <li v-for="t in data.recent" :key="`${t.at}-${t.title}`">
          <img
            v-if="showCover(t.cover)"
            class="lb-cover"
            :src="t.cover"
            alt=""
            width="32"
            height="32"
            loading="lazy"
            @error="broken.add(t.cover)"
          />
          <span v-else class="lb-cover" aria-hidden="true"><Icon name="lucide:music-2" /></span>
          <div class="min-w-0">
            <div class="ellipsis">{{ t.title }}</div>
            <div class="who ellipsis">{{ t.artist }}</div>
          </div>
          <time v-if="t.at" :datetime="new Date(t.at).toISOString()">
            {{ formatAgo(t.at, now) }}
          </time>
          <a
            class="ne-link"
            :href="t.neteaseUrl"
            target="_blank"
            rel="noopener"
            :aria-label="`${t.neteaseMatched ? '在网易云音乐打开' : '在网易云音乐搜索'}：${t.title}`"
            :title="t.neteaseMatched ? '在网易云音乐打开' : '在网易云音乐搜索'"
          >
            <Icon name="simple-icons:neteasecloudmusic" aria-hidden="true" />
          </a>
        </li>
      </ol>
    </template>
  </StatusCard>
</template>
