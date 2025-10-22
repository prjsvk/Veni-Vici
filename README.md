# Web Development Project 4 - Veni Vici

Submitted by: **Surya Varun Kolachana**

This web app: **Discover random artworks from The Metropolitan Museum of Art with ban list functionality**

Time spent: **8** hours spent in total

## Required Features

The following **required** functionality is completed:

- [x] **Application features a button that creates a new API fetch request on click and displays at least three attributes and an image obtained from the returned JSON data**
  - The type of attribute displayed for each image should be consistent across API calls (i.e. if you are using a cat API, and display the color, breed, and age in response to an initial API call, subsequent button clicks should also result in the color, breed, and age being displayed)
- [x] **Only one item/data from API call response is viewable at a time and at least one image is displayed per API call**
  - A single result of an API call is displayed at a time 
  - Displayed attributes should match the displayed image (i.e., if showing a picture of a Siamese cat and the attribute breed, the displayed breed should be 'Siamese' not 'Ragdoll' or another breed that doesn't match)
  - There is at least one image per API call
- [x] **API call response results should appear random to the user**
  - Clicking on the API call button should generate a seemingly random new result each time
  - Note: Repeat results are permitted but the API used should have a reasonably large amount of data and repeats should not be frequent
- [x] **Clicking on a displayed value for one attribute adds it to a displayed ban list**
  - At least one attribute for each API result should be clickable
  - Clicking on a clickable attribute not on the ban list, should immediately add it to the ban list 
  - Clicking on an attribute in the ban list should immediately remove it from the ban list 
- [x] **Attributes on the ban list prevent further images/API results with that attribute from being displayed**
  - Clicking on the API call button should not result in any image/attributes with attribute values in the ban list being displayed (ex. Using a cat API, if the ban list includes the value 'Siberian' for the breed attribute, clicking on the Discover button should never result in a Siberian cat being displayed)
  - Note: More attribute values on the ban list may result in a higher frequency of repeat results

The following **optional** features are implemented:

- [x] Multiple types of attributes are clickable and can be added to the ban list
- [x] Users can see a stored history of their previously displayed results from this session
  - A dedicated section of the application displays all the previous images/attributes seen before
  - Each time the API call button is clicked, the history updates with the newest API result

## Video Walkthrough

Here's a walkthrough of implemented user stories:

https://go.screenpal.com/watch/cT63nknbEFq

<!-- Replace this with your actual GIF -->
GIF created with **ScreenToGif**  

## Notes

### Challenges Encountered:

1. **API Data Quality**: The Metropolitan Museum of Art API has some inconsistent data - some artworks missing images, some with incomplete attribute data. Implemented robust error handling and data validation.

2. **Ban List Filtering**: Since the API doesn't support server-side filtering for multiple criteria, had to implement client-side filtering with efficient algorithms to handle large datasets.

3. **Performance Optimization**: Loading thousands of artwork IDs initially and implementing efficient random selection while avoiding repeats required careful memory management.

4. **Image Loading**: Some high-resolution images took time to load, so implemented loading spinners and image preloading for better user experience.

5. **Cross-browser Compatibility**: Ensured consistent behavior across different browsers with proper event handling and CSS compatibility.

### Technical Solutions:

- **Efficient Randomization**: Pre-loaded all object IDs and implemented smart random selection with repeat prevention
- **Robust Error Handling**: Comprehensive error handling for API failures, missing images, and invalid data
- **Client-side Filtering**: Implemented efficient ban list filtering that works with large datasets
- **Responsive Design**: Mobile-first approach with flexible grid layouts
- **State Management**: Proper state management for ban list, history, and current artwork

## License

    Copyright 2024 Surya Varun Kolachana

    Licensed under the Apache License, Version 2.0 (the "License");
    you may not use this file except in compliance with the License.
    You may obtain a copy of the License at

        http://www.apache.org/licenses/LICENSE-2.0

    Unless required by applicable law or agreed to in writing, software
    distributed under the License is distributed on an "AS IS" BASIS,
    WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
    See the License for the specific language governing permissions and
    limitations under the License.