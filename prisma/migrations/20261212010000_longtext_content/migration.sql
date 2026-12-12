-- Article bodies were TEXT (64 KB) and long template articles were silently truncated.
ALTER TABLE `posts` MODIFY `content` LONGTEXT NOT NULL;
ALTER TABLE `post_revisions` MODIFY `content` LONGTEXT NOT NULL;
ALTER TABLE `pages` MODIFY `content` LONGTEXT NOT NULL;
ALTER TABLE `page_revisions` MODIFY `content` LONGTEXT NOT NULL;
ALTER TABLE `localized_articles` MODIFY `content` LONGTEXT NOT NULL;
