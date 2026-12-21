-- 도어리 010: 방 음성 인사말(10초) — media 저장소에 오디오 허용
update storage.buckets set allowed_mime_types = array['video/mp4','video/webm','video/quicktime','image/jpeg','image/png','image/webp','audio/webm','audio/mp4','audio/ogg','audio/mpeg'] where id = 'media';
