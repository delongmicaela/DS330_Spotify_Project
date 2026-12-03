# Behind the Beat: Exploring Spotify Music Trends and Popularity

Project Overview
Behind the Beat is an interactive visual analytics web application that explores how musical characteristics relate to a song's popularity across different musical genres. 


Why Behind the Beat Matters
While major record labels and established musicians have access to analytic teams and proprietary streaming telemetry, independent and emerging artists often lack accessible tools to make data-informed decisions. By combining programmatic D3.js visualizations with interactive Tableau analytical dashboards, Behind the Beat democratizes Spotify audio insights so smaller artists can explore genre benchmarks and identify what audio traits resonate most with listeners. 


The Dataset
We are using the Spotify Tracks Dataset sourced from Kaggle:
Spotify Tracks Dataset (Maharshi Pandya, Kaggle)


Data Preprocessing & Derived Metrics 
1. Data Cleaning:
2. Derived Popularity Tiers:
3. Genre Aggregations & Correlations: Computed per-genre track counts, mean popularity scores, and Pearson correlation matrices between audio attributes and popularity. 


Visual Idioms & Interactive Features
Moving beyond the basics of visualizations we are integrating four coordinated visual idioms:
1. D3.js Interactive Genre Map (Genre Popularity)

  a. Encodings:

  b. Interaction:

2. D3.js Correlation Heatmap (What Drives Popularity)
  a. Encodings:

  b. Interaction:

3. Tableau Interactive Box Plots (Explore Popular Tracks)
  a. Encodings: Displays medians, IQR, whiskers and outlier across the popularity tiers.

  b. Interaction: Dynamic dropdown filters allow users to slice Track Gener and swap audio dimensions via a Selected Audio Feature parameter calculated in Tableau.

4. Tableau Popularity Explorer Grid (Popularity Dashboard)
  a.Encodings: A 2d binned matrix (0.05 bin increments) plotting Danceability v. Energy, where the square color encodes AVG(Popularity) and square size encodes track density (CNTD(Track ID)).

  b. Interaction: Linked genre filtering and cross-view highlighting isolated “sweet spot” feature combinations within any chosen genre. 


Collaboration & Project Board
Managing tasks using GutHub and sync twice weekly to review pull requests and test cross-platform integration:
1. Harshi - Data & D3.js Lead: Built the Python preprocessing pipeline, engineered the D3.js treemap and correlation heatmap and integrated the responsive HTML/CSS web shell. 
2. Micaela - Tableau Lead: Designed the Popularity Group calculated fields, Selected Audio Feature parameter controls, disaggregated box plots, binned popularity explorer, and Tableau Public web embed. 

