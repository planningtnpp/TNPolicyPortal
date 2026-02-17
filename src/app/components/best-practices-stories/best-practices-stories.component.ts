import { AfterViewInit, Component, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-best-practices-stories',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './best-practices-stories.component.html',
  styleUrl: './best-practices-stories.component.scss'
})
export class BestPracticesStoriesComponent implements AfterViewInit {

  slides = [
    {
      image: 'https://res.cloudinary.com/muhammederdem/image/upload/q_60/v1535759872/kuldar-kalvik-799168-unsplash.webp',
      date: '26 December 2019',
      title: 'Lorem Ipsum Dolor',
      text: 'Lorem ipsum dolor sit amet consectetur, adipisicing elit. Recusandae voluptate repellendus magni illo ea animi?'
    },
    {
      image: 'https://res.cloudinary.com/muhammederdem/image/upload/q_60/v1535759871/jason-leung-798979-unsplash.webp',
      date: '27 December 2019',
      title: 'Innovation in Technology',
      text: 'Exploring new technologies and their impact on modern society and business practices.'
    },
    {
      image: 'https://res.cloudinary.com/muhammederdem/image/upload/q_60/v1535759871/alessandro-capuzzi-799180-unsplash.webp',
      date: '28 December 2019',
      title: 'Digital Transformation Journey',
      text: 'A comprehensive guide to transforming your organization in the digital age.'
    },
    {
      image: 'https://res.cloudinary.com/muhammederdem/image/upload/q_60/v1535759872/kuldar-kalvik-799168-unsplash.webp',
      date: '29 December 2019',
      title: 'Success Stories',
      text: 'Real-world examples of organizations that achieved remarkable growth through innovation.'
    },
    {
      image: 'https://res.cloudinary.com/muhammederdem/image/upload/q_60/v1535759871/jason-leung-798979-unsplash.webp',
      date: '30 December 2019',
      title: 'Best Practices Guide',
      text: 'Industry standards and best practices for sustainable and scalable growth.'
    },
    {
      image: 'https://res.cloudinary.com/muhammederdem/image/upload/q_60/v1535759871/alessandro-capuzzi-799180-unsplash.webp',
      date: '31 December 2019',
      title: 'Future Trends',
      text: 'Anticipating market trends and preparing your organization for future challenges.'
    }
  ];

  currentIndex = 0;
  currentSlide = this.slides[0];

  constructor(private el: ElementRef) {}

  ngAfterViewInit(): void {
    const nextBtn = this.el.nativeElement.querySelector('.next');
    const prevBtn = this.el.nativeElement.querySelector('.prev');

    nextBtn?.addEventListener('click', () => {
      this.nextSlide();
    });

    prevBtn?.addEventListener('click', () => {
      this.prevSlide();
    });
  }

  nextSlide(): void {
    const wrapper = this.el.nativeElement.querySelector('.blog-slider__wrp');
    wrapper.style.transform = 'translateX(-100%)';
    
    setTimeout(() => {
      const first = wrapper.children[0];
      wrapper.appendChild(first);
      wrapper.style.transition = 'none';
      wrapper.style.transform = 'translateX(0)';
      
      this.currentIndex = (this.currentIndex + 1) % this.slides.length;
      this.currentSlide = this.slides[this.currentIndex];
      
      setTimeout(() => {
        wrapper.style.transition = 'transform 1.5s cubic-bezier(0.4, 0, 0.2, 1)';
      }, 50);
    }, 1500);
  }

  prevSlide(): void {
    const wrapper = this.el.nativeElement.querySelector('.blog-slider__wrp');
    const last = wrapper.children[wrapper.children.length - 1];
    wrapper.insertBefore(last, wrapper.children[0]);
    wrapper.style.transition = 'none';
    wrapper.style.transform = 'translateX(-100%)';
    
    setTimeout(() => {
      this.currentIndex = (this.currentIndex - 1 + this.slides.length) % this.slides.length;
      this.currentSlide = this.slides[this.currentIndex];
      
      wrapper.style.transition = 'transform 1.5s cubic-bezier(0.4, 0, 0.2, 1)';
      // wrapper.style.transform = 'translateX(0)';
    }, 50);
  }
}
