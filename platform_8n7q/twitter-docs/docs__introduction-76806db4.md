Title: X API v2 - X

URL Source: https://docs.x.com/x-api/introduction

Markdown Content:
X API v2 - X

===============

[X home page![Image 1: light logo](https://mintcdn.com/x-preview/VdW8U-B9RRDINhor/logo/light.svg?maxW=168&auto=format&n=VdW8U-B9RRDINhor&q=85&s=4f460a7c830dd8b29c8b7f4c15607f9d)![Image 2: dark logo](https://mintcdn.com/x-preview/VdW8U-B9RRDINhor/logo/dark.svg?maxW=168&auto=format&n=VdW8U-B9RRDINhor&q=85&s=d0c43566861ba107109dc87211f3a17f)](https://docs.x.com/)

English

Search...

Ctrl K Ask AI

*   [Support](https://developer.x.com/en/support)
*   [Developer portal](https://developer.x.com/en/portal/petition/essential/basic-info)
*   [Developer portal](https://developer.x.com/en/portal/petition/essential/basic-info)

Search...

Navigation

Overview

X API v2

[Home](https://docs.x.com/overview)[X API](https://docs.x.com/x-api/introduction)[X Ads API](https://docs.x.com/x-ads-api/introduction)[Tutorials](https://docs.x.com/tutorials/explore-a-users-posts)[Use Cases](https://docs.x.com/use-cases/build-for-business)[Success Stories](https://docs.x.com/success-stories)[Status](https://docs.x.com/status)[Changelog](https://docs.x.com/changelog)

*   [Developer Portal](https://developer.x.com/en/portal/petition/essential/basic-info)
*   [Forums](https://devcommunity.x.com/)
*   [GitHub](https://github.com/xdevplatform)

##### Overview

*   [Introduction](https://docs.x.com/x-api/introduction)
*   Getting started  
*   Tools and libraries  
*   Migration guide  
*   [What to build](https://docs.x.com/x-api/what-to-build)
*   Fundamentals  

##### Posts

*   Search  
*   Post Counts  
*   Filtered Stream  
*   Timelines  
*   Post Lookup  
*   Bookmarks  
*   Manage Posts  
*   Reposts  
*   Quotes  
*   Hide replies  

##### Users

*   User Lookup  
*   Search  
*   Follows  
*   Mutes  
*   Blocks  

##### Direct Messages

*   Manage  
*   Lookup  
*   Blocks  

##### Likes

*   [Introduction](https://docs.x.com/x-api/posts/likes/introduction)
*   Guides  
*   [GET Get liked Posts](https://docs.x.com/x-api/users/get-liked-posts)
*   [GET Get Liking Users](https://docs.x.com/x-api/posts/get-liking-users)
*   [POST Like Post](https://docs.x.com/x-api/users/like-post)
*   [DEL Unlike Post](https://docs.x.com/x-api/users/unlike-post)

##### Lists

*   Lookup Lists  
*   Lookup List Posts  
*   Manage Lists  
*   List Members  
*   Pinned Lists  

##### Spaces

*   [Introduction](https://docs.x.com/x-api/spaces/introduction)
*   Spaces Lookup  
*   Search Spaces  

##### Communities

*   Communities Lookup  
*   Search Communities  

##### Community Notes

*   [Introduction](https://docs.x.com/x-api/community-notes/introduction)
*   [Quickstart](https://docs.x.com/x-api/community-notes/quickstart)
*   [GET Search for Posts Eligible for Community Notes](https://docs.x.com/x-api/community-notes/search-for-posts-eligible-for-community-notes)
*   [GET Search for Community Notes Written](https://docs.x.com/x-api/community-notes/search-for-community-notes-written)
*   [POST Create a Community Note](https://docs.x.com/x-api/community-notes/create-a-community-note)
*   [DEL Delete a Community Note](https://docs.x.com/x-api/community-notes/delete-a-community-note)

##### Trends

*   Trends  
*   Personalized Trends  

##### Media

*   [Introduction](https://docs.x.com/x-api/media/introduction)
*   Upload  
*   Metadata  

##### Usage

*   [Introduction](https://docs.x.com/x-api/usage/introduction)
*   [GET Get usage](https://docs.x.com/x-api/usage/get-usage)

##### Compliance

*   Batch Compliance  
*   Compliance streams  

##### Enterprise v2

*   Engagement Metrics  
*   Account Activity  
*   Webhooks  
*   Volume Streams  

##### Likes Streams

*   [GET Stream all Likes](https://docs.x.com/x-api/stream/stream-all-likes)
*   [GET Stream sampled Likes](https://docs.x.com/x-api/stream/stream-sampled-likes)

##### GNIP 2.0

*   Fundamentals  
*   [Enterprise](https://docs.x.com/x-api/enterprise-gnip-2.0/enterprise-gnip)
*   [PowerTrack API](https://docs.x.com/x-api/enterprise-gnip-2.0/powertrack-api)
*   [Decahose API](https://docs.x.com/x-api/enterprise-gnip-2.0/fundamentals/decahose-api)
*   [Account Activity API: Enterprise](https://docs.x.com/x-api/enterprise-gnip-2.0/fundamentals/account-activity)
*   [Search API](https://docs.x.com/x-api/enterprise-gnip-2.0/fundamentals/search-api)
*   [Engagement API](https://docs.x.com/x-api/enterprise-gnip-2.0/fundamentals/engagement-api)
*   [Compliance Firehose API](https://docs.x.com/x-api/enterprise-gnip-2.0/fundamentals/firehouse)
*   [Usage API](https://docs.x.com/x-api/enterprise-gnip-2.0/fundamentals/usage)

Overview

X API v2
========

X API v2 gives you programmatic access to X’s global conversation—posts, users, spaces, DMs, lists, trends, media, and more. Build apps, analyze data, and create new experiences with powerful, modern endpoints.

* * *

[​](https://docs.x.com/x-api/introduction#key-features)

Key Features
---------------------------------------------------------------------

[Rich Data Objects ----------------- Access detailed, structured data for posts, users, media, and more with comprehensive field selection.](https://docs.x.com/x-api/fundamentals/data-dictionary)[Advanced Metrics ---------------- Get engagement analytics, real-time metrics, and detailed insights for your data.](https://docs.x.com/x-api/fundamentals/metrics)[Real-time Streams ----------------- Subscribe to filtered or sampled streams for live updates and real-time data processing.](https://docs.x.com/x-api/posts/filtered-stream/introduction)

* * *

[​](https://docs.x.com/x-api/introduction#api-tiers-%26-pricing)

API Tiers & Pricing
-------------------------------------------------------------------------------------

[### Free $0/month For testing #### What's included: 1 project 1 app / project 100 posts / month (reads) 500 posts / month (writes) [Login with X](https://docs.x.com/fundamentals/authentication/guides/log-in-with-x) access Basic v2 endpoints access](https://developer.x.com/en/portal/products)[Popular ### Basic $200/month For hobbyists and prototypes #### What's included: 1 project 2 apps / project 15,000 posts / month (reads) 50,000 posts / month (writes) Full v2 endpoints access](https://developer.x.com/en/portal/products)[### Pro $5,000/month For startups scaling their business #### What's included: 1 project 3 apps / project 1,000,000 posts / month (reads) 300,000 posts / month (writes) [Full-archive search](https://docs.x.com/x-api/posts/search/introduction#full-archive-search) access [Filtered stream](https://docs.x.com/x-api/posts/filtered-stream/introduction) access Priority support](https://developer.x.com/en/portal/products)

### [​](https://docs.x.com/x-api/introduction#need-enterprise-level-access%3F)

Need Enterprise-level access?

For businesses and scaled commercial projects, we offer custom solutions with dedicated support, complete streams, backfill capabilities, and custom integrations.

[Contact us about Enterprise](https://docs.x.com/enterprise/forms/enterprise-api-interest)

* * *

[​](https://docs.x.com/x-api/introduction#get-started-tools)

Get Started Tools
-------------------------------------------------------------------------------

[Client Libraries ---------------- Official and community SDKs for fast integration. Support for TypeScript, Java, Python, and more. [Browse libraries](https://docs.x.com/x-api/tools-and-libraries/overview)](https://docs.x.com/x-api/tools-and-libraries/overview)[Postman Collection ------------------ Explore endpoints visually and test requests with our comprehensive Postman collection. [Get started with Postman](https://app.getpostman.com/run-collection/9956214-784efcda-ed4c-4491-a4c0-a26470a67400)](https://app.getpostman.com/run-collection/9956214-784efcda-ed4c-4491-a4c0-a26470a67400)[Sample Code ----------- Example apps, code samples, and tutorials on GitHub to help you get started quickly. [Get started with our sample code](https://github.com/xdevplatform)](https://github.com/xdevplatform)

* * *

[​](https://docs.x.com/x-api/introduction#support-%26-community)

Support & Community
-------------------------------------------------------------------------------------

[Get support](https://developer.x.com/en/support/twitter-api.html)

[Join the forum](https://devcommunity.x.com/)

[About the X API](https://docs.x.com/x-api/getting-started/about-x-api)

[x](https://x.com/xdevelopers)[github](https://github.com/xdevplatform)

Assistant

Responses are generated using AI and may contain mistakes.
