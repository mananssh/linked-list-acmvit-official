"use client";

import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Users, Calendar, Star, Search, X } from 'lucide-react';
import {
  createPerson,
  getAllPeople,
  updatePerson,
  deletePerson,
  type CreatePersonData
} from '@/lib/actions/people';
import {
  createEvent,
  getAllEvents,
  updateEvent,
  deleteEvent,
  type CreateEventData
} from '@/lib/actions/events';
import { PersonWithCounts, EventWithCharacters } from '@/lib/types';
import Image from 'next/image';

interface UploadResponse {
  publicUrl: string;
  fileName: string;
}

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState<'people' | 'events'>('people');
  const [people, setPeople] = useState<PersonWithCounts[]>([]);
  const [events, setEvents] = useState<EventWithCharacters[]>([]);
  const [showPersonModal, setShowPersonModal] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingPerson, setEditingPerson] = useState<PersonWithCounts | null>(null);
  const [editingEvent, setEditingEvent] = useState<EventWithCharacters | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadingImages, setUploadingImages] = useState<{ [key: string]: boolean }>({});

  // Person form state
  const [personForm, setPersonForm] = useState<CreatePersonData & { funFacts: string[]; profileImages: string[] }>({
    name: '',
    nickname: '',
    email: '',
    profileImages: [''],
    bio: '',
    graduationYear: new Date().getFullYear(),
    major: '',
    position: '',
    funFacts: ['']
  });

  // Event form state
  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    mainCharacterId: '',
    sideCharacterIds: [] as string[],
    eventDate: '',
    location: '',
    eventType: 'social',
    mood: 'funny',
    impactLevel: 3,
    images: [''],
    tags: [''],
    isFeatured: false
  });

  const eventTypes = ['social', 'meeting', 'competition', 'workshop', 'trip', 'other'];
  const moods = ['funny', 'epic', 'embarrassing', 'heartwarming', 'crazy', 'inspiring'];

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [peopleData, eventsData] = await Promise.all([
        getAllPeople(),
        getAllEvents()
      ]);
      setPeople(peopleData);
      setEvents(eventsData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
    setLoading(false);
  };

  const resetPersonForm = () => {
    setPersonForm({
      name: '',
      nickname: '',
      email: '',
      profileImages: [''],
      bio: '',
      graduationYear: new Date().getFullYear(),
      major: '',
      position: '',
      funFacts: ['']
    });
  };

  const resetEventForm = () => {
    setEventForm({
      title: '',
      description: '',
      mainCharacterId: '',
      sideCharacterIds: [],
      eventDate: '',
      location: '',
      eventType: 'social',
      mood: 'funny',
      impactLevel: 3,
      images: [''],
      tags: [''],
      isFeatured: false
    });
  };

  const handlePersonSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Clean up form data
      const formData: CreatePersonData = {
        ...personForm,
        profileImages: personForm.profileImages.filter(img => img.trim() !== ''),
        funFacts: personForm.funFacts.filter(fact => fact.trim() !== ''),
        nickname: personForm.nickname || undefined,
        email: personForm.email || undefined,
        bio: personForm.bio || undefined,
        major: personForm.major || undefined,
        position: personForm.position || undefined,
      };

      let result;
      if (editingPerson) {
        result = await updatePerson(editingPerson.id, formData);
      } else {
        result = await createPerson(formData);
      }

      if (result.success) {
        await loadData(); // Reload data to get updated counts
        setShowPersonModal(false);
        setEditingPerson(null);
        resetPersonForm();
      } else {
        alert(result.error || 'Failed to save person');
      }
    } catch (error) {
      console.error('Error saving person:', error);
      alert('Failed to save person');
    }
    setLoading(false);
  };

  const handleEventSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Clean up form data
      const formData: CreateEventData = {
        title: eventForm.title,
        description: eventForm.description,
        mainCharacterId: eventForm.mainCharacterId,
        sideCharacterIds: eventForm.sideCharacterIds.length > 0 ? eventForm.sideCharacterIds : undefined,
        eventDate: eventForm.eventDate ? new Date(eventForm.eventDate) : undefined,
        location: eventForm.location || undefined,
        eventType: eventForm.eventType || undefined,
        mood: eventForm.mood || undefined,
        impactLevel: eventForm.impactLevel,
        images: eventForm.images.filter(img => img.trim() !== ''),
        tags: eventForm.tags.filter(tag => tag.trim() !== ''),
        isFeatured: eventForm.isFeatured
      };

      let result;
      if (editingEvent) {
        result = await updateEvent(editingEvent.id, formData);
      } else {
        result = await createEvent(formData);
      }

      if (result.success) {
        await loadData(); // Reload data
        setShowEventModal(false);
        setEditingEvent(null);
        resetEventForm();
      } else {
        alert(result.error || 'Failed to save event');
      }
    } catch (error) {
      console.error('Error saving event:', error);
      alert('Failed to save event');
    }
    setLoading(false);
  };

  const handleEditPerson = (person: PersonWithCounts) => {
    setEditingPerson(person);
    setPersonForm({
      name: person.name,
      nickname: person.nickname || '',
      email: person.email || '',
      profileImages: person.profileImages.length > 0 ? person.profileImages : [''],
      bio: person.bio || '',
      graduationYear: person.graduationYear || new Date().getFullYear(),
      major: person.major || '',
      position: person.position || '',
      funFacts: person.funFacts.length > 0 ? person.funFacts : ['']
    });
    setShowPersonModal(true);
  };

  const handleEditEvent = (event: EventWithCharacters) => {
    setEditingEvent(event);
    setEventForm({
      title: event.title,
      description: event.description,
      mainCharacterId: event.mainCharacterId,
      sideCharacterIds: event.sideCharacters.map(sc => sc.personId),
      eventDate: event.eventDate ? new Date(event.eventDate).toISOString().split('T')[0] : '',
      location: event.location || '',
      eventType: event.eventType || 'social',
      mood: event.mood || 'funny',
      impactLevel: event.impactLevel || 3,
      images: event.images.length > 0 ? event.images : [''],
      tags: event.tags.length > 0 ? event.tags : [''],
      isFeatured: event.isFeatured || false
    });
    setShowEventModal(true);
  };

  const handleDeletePerson = async (id: string) => {
    if (confirm('Are you sure you want to delete this person? This will also delete all their events.')) {
      setLoading(true);
      const result = await deletePerson(id);
      if (result.success) {
        await loadData();
      } else {
        alert(result.error || 'Failed to delete person');
      }
      setLoading(false);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (confirm('Are you sure you want to delete this event?')) {
      setLoading(true);
      const result = await deleteEvent(id);
      if (result.success) {
        await loadData();
      } else {
        alert(result.error || 'Failed to delete event');
      }
      setLoading(false);
    }
  };

  const addArrayField = <T extends Record<string, any>>(
    field: keyof T,
    setForm: React.Dispatch<React.SetStateAction<T>>,
    form: T
  ) => {
    setForm({ ...form, [field]: [...(form[field] as string[]), ''] });
  };

  const removeArrayField = <T extends Record<string, any>>(
    field: keyof T,
    index: number,
    setForm: React.Dispatch<React.SetStateAction<T>>,
    form: T
  ) => {
    const newArray = (form[field] as string[]).filter((_, i) => i !== index);
    setForm({ ...form, [field]: newArray });
  };

  const updateArrayField = <T extends Record<string, any>>(
    field: keyof T,
    index: number,
    value: string,
    setForm: React.Dispatch<React.SetStateAction<T>>,
    form: T
  ) => {
    const newArray = [...(form[field] as string[])];
    newArray[index] = value;
    setForm({ ...form, [field]: newArray });
  };

  const filteredPeople = people.filter(person =>
    person.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (person.nickname && person.nickname.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredEvents = events.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  interface HandleImageUploadEvent extends React.ChangeEvent<HTMLInputElement> { }

  interface HandleImageUploadResponse {
    publicUrl: string;
  }

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    index: number,
    type: 'person' | 'event'
  ): Promise<void> => {
    const file = event.target.files?.[0];
    if (!file) return;

    const uploadKey = `${type}-${index}`;
    setUploadingImages(prev => ({ ...prev, [uploadKey]: true }));

    try {
      // Create filename: type + timestamp + random string
      const timestamp = new Date().getTime();
      const randomString = Math.random().toString(36).substring(2, 8);
      const fileExtension = file.name.split('.').pop();
      const fileName = `${type}_${timestamp}_${randomString}.${fileExtension}`;

      // Create FormData for upload
      const formData = new FormData();
      formData.append('file', file);
      formData.append('fileName', fileName);

      // Upload to GCP bucket
      const response = await fetch('/api/upload-to-gcp', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const { publicUrl }: UploadResponse = await response.json();

      // Update the form with the GCP public URL
      if (type === 'person') {
        setPersonForm(prev => {
          const newProfileImages = [...prev.profileImages];
          newProfileImages[index] = publicUrl;
          return { ...prev, profileImages: newProfileImages };
        });
      } else {
        setEventForm(prev => {
          const newImages = [...prev.images];
          newImages[index] = publicUrl;
          return { ...prev, images: newImages };
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Error uploading image');
    } finally {
      setUploadingImages(prev => ({ ...prev, [uploadKey]: false }));
      event.target.value = ''; // Reset input
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
            <div className="flex space-x-4">
              <button
                onClick={() => setActiveTab('people')}
                className={`flex items-center px-4 py-2 rounded-lg font-medium ${activeTab === 'people'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-500 hover:text-gray-700'
                  }`}
              >
                <Users className="w-4 h-4 mr-2" />
                People ({people.length})
              </button>
              <button
                onClick={() => setActiveTab('events')}
                className={`flex items-center px-4 py-2 rounded-lg font-medium ${activeTab === 'events'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-500 hover:text-gray-700'
                  }`}
              >
                <Calendar className="w-4 h-4 mr-2" />
                Events ({events.length})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Actions */}
        <div className="flex justify-between items-center mb-6">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-black" />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            onClick={() => {
              if (activeTab === 'people') {
                resetPersonForm();
                setEditingPerson(null);
                setShowPersonModal(true);
              } else {
                resetEventForm();
                setEditingEvent(null);
                setShowEventModal(true);
              }
            }}
            disabled={loading}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add {activeTab === 'people' ? 'Person' : 'Event'}
          </button>
        </div>

        {loading && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading...</p>
          </div>
        )}

        {/* People Tab */}
        {activeTab === 'people' && !loading && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPeople.map((person) => (
              <div key={person.id} className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex flex-col justify-between items-start gap-2 mb-2">
                  <div>
                    <Image
                      priority
                      src={
                        person.profileImages && person.profileImages.length > 0
                          ? person.profileImages[Math.floor(Math.random() * person.profileImages.length)]
                          : "/default-profile.jpeg" // fallback image
                      }
                      alt={person.name}
                      width={300}
                      height={300}
                      className="rounded-lg min-h-[300px] min-w-[300px] max-h-[300px] max-w-[300px] object-cover mb-5"
                    />
                    <h3 className="text-lg font-semibold text-gray-900">{person.name}</h3>
                    {person.nickname && (
                      <p className="text-sm text-gray-500">"{person.nickname}"</p>
                    )}
                    {person.position && (
                      <p className="text-sm text-blue-600 font-medium">{person.position}</p>
                    )}
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleEditPerson(person)}
                      className="p-1 text-black hover:text-blue-600"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeletePerson(person.id)}
                      className="p-1 text-black hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 text-sm text-gray-600">
                  {person.email && <p>📧 {person.email}</p>}
                  {person.major && <p>🎓 {person.major}</p>}
                  {person.graduationYear && <p>📅 Class of {person.graduationYear}</p>}

                  <div className="flex justify-between pt-2 border-t">
                    <span>Main Character: {person._count.mainCharacterEvents}</span>
                    <span>Side Character: {person._count.sideCharacterEvents}</span>
                  </div>

                  {person.bio && (
                    <p className="italic text-gray-500 mt-2">"{person.bio}"</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Events Tab */}
        {activeTab === 'events' && !loading && (
          <div className="space-y-6">
            {filteredEvents.map((event) => (
              <div key={event.id} className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{event.title}</h3>
                      {event.isFeatured && <Star className="w-4 h-4 text-yellow-500 fill-current" />}
                    </div>
                    <p className="text-gray-600 mb-2">{event.description}</p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-500">
                      <div>
                        <span className="font-medium">Main:</span> {event.mainCharacter.name}
                      </div>
                      {event.eventDate && (
                        <div>
                          <span className="font-medium">Date:</span> {new Date(event.eventDate).toLocaleDateString()}
                        </div>
                      )}
                      {event.location && (
                        <div>
                          <span className="font-medium">Location:</span> {event.location}
                        </div>
                      )}
                      <div>
                        <span className="font-medium">Impact:</span> {event.impactLevel}/5
                      </div>
                    </div>

                    {event.sideCharacters.length > 0 && (
                      <div className="mt-2">
                        <span className="text-sm font-medium text-gray-500">Side Characters:</span>
                        <span className="text-sm text-gray-600 ml-2">
                          {event.sideCharacters.map(sc => sc.person.name).join(', ')}
                        </span>
                      </div>
                    )}

                    {event.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-3">
                        {event.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex space-x-1 ml-4">
                    <button
                      onClick={() => handleEditEvent(event)}
                      className="p-1 text-black hover:text-blue-600"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteEvent(event.id)}
                      className="p-1 text-black hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Person Modal */}
      {showPersonModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">
                  {editingPerson ? 'Edit Person' : 'Add New Person'}
                </h2>
                <button
                  onClick={() => {
                    setShowPersonModal(false);
                    setEditingPerson(null);
                    resetPersonForm();
                  }}
                  className="text-black hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handlePersonSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={personForm.name}
                      onChange={(e) => setPersonForm({ ...personForm, name: e.target.value })}
                      className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nickname
                    </label>
                    <input
                      type="text"
                      value={personForm.nickname}
                      onChange={(e) => setPersonForm({ ...personForm, nickname: e.target.value })}
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={personForm.email}
                      onChange={(e) => setPersonForm({ ...personForm, email: e.target.value })}
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Graduation Year
                    </label>
                    <input
                      type="number"
                      value={personForm.graduationYear}
                      onChange={(e) => setPersonForm({ ...personForm, graduationYear: parseInt(e.target.value) || new Date().getFullYear() })}
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Major
                    </label>
                    <input
                      type="text"
                      value={personForm.major}
                      onChange={(e) => setPersonForm({ ...personForm, major: e.target.value })}
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Position
                    </label>
                    <input
                      type="text"
                      value={personForm.position}
                      onChange={(e) => setPersonForm({ ...personForm, position: e.target.value })}
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bio
                  </label>
                  <textarea
                    value={personForm.bio}
                    onChange={(e) => setPersonForm({ ...personForm, bio: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Profile Images */}
                <div>
                  <h3 className="text-lg font-medium mb-4">Profile Images</h3>

                  {personForm.profileImages.map((image, index) => (
                    <div key={index} className="flex items-center gap-3 mb-3">
                      <div className="flex-1">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload(e, index, 'person')}
                          disabled={uploadingImages[`person-${index}`]}
                          className="flex-1 px-3 py-2 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        {image && image.startsWith('http') && (
                          <div className="mt-2 flex items-center gap-2">
                            <img
                              src={image}
                              alt="Uploaded"
                              className="w-16 h-16 object-cover rounded"
                            />
                            <a
                              href={image}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-blue-600 underline break-all"
                            >
                              {image}
                            </a>
                          </div>
                        )}
                        {uploadingImages[`person-${index}`] && (
                          <div className="mt-2 text-sm text-gray-500">
                            Uploading...
                          </div>
                        )}
                      </div>
                      {personForm.profileImages.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeArrayField('profileImages', index, setPersonForm, personForm)}
                          className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => addArrayField('profileImages', setPersonForm, personForm)}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    + Add Image
                  </button>
                </div>

                {/* Fun Facts */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fun Facts
                  </label>
                  {personForm.funFacts.map((fact, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                      <input
                        type="text"
                        placeholder="Fun fact"
                        value={fact}
                        onChange={(e) => updateArrayField('funFacts', index, e.target.value, setPersonForm, personForm)}
                        className="flex-1 text-black px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      {personForm.funFacts.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeArrayField('funFacts', index, setPersonForm, personForm)}
                          className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayField('funFacts', setPersonForm, personForm)}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    + Add Fun Fact
                  </button>
                </div>

                <div className="flex justify-end space-x-3 pt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPersonModal(false);
                      setEditingPerson(null);
                      resetPersonForm();
                    }}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : (editingPerson ? 'Update' : 'Create')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Event Modal */}
      {/* Event Modal */}
      {showEventModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  {editingEvent ? 'Edit Event' : 'Add New Event'}
                </h2>
                <button
                  onClick={() => {
                    setShowEventModal(false);
                    setEditingEvent(null);
                    resetEventForm();
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleEventSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={eventForm.title}
                      onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                      placeholder="Enter event title"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description *
                    </label>
                    <textarea
                      required
                      value={eventForm.description}
                      onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                      placeholder="Describe what happened..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Main Character *
                    </label>
                    <select
                      required
                      value={eventForm.mainCharacterId}
                      onChange={(e) => setEventForm({ ...eventForm, mainCharacterId: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                    >
                      <option value="">Select main character</option>
                      {people.map((person) => (
                        <option key={person.id} value={person.id}>
                          {person.name} {person.nickname ? `(${person.nickname})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Event Date
                    </label>
                    <input
                      type="date"
                      value={eventForm.eventDate}
                      onChange={(e) => setEventForm({ ...eventForm, eventDate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={eventForm.location}
                      onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                      placeholder="Where did this happen?"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Event Type
                    </label>
                    <select
                      value={eventForm.eventType}
                      onChange={(e) => setEventForm({ ...eventForm, eventType: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                    >
                      {eventTypes.map((type) => (
                        <option key={type} value={type}>
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mood
                    </label>
                    <select
                      value={eventForm.mood}
                      onChange={(e) => setEventForm({ ...eventForm, mood: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                    >
                      {moods.map((mood) => (
                        <option key={mood} value={mood}>
                          {mood.charAt(0).toUpperCase() + mood.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Impact Level (1-5)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      value={eventForm.impactLevel}
                      onChange={(e) => setEventForm({ ...eventForm, impactLevel: parseInt(e.target.value) || 1 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                    />
                  </div>
                </div>

                {/* Side Characters */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Side Characters
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-40 overflow-y-auto border border-gray-200 rounded-lg p-3">
                    {people
                      .filter(person => person.id !== eventForm.mainCharacterId)
                      .map((person) => (
                        <label key={person.id} className="flex items-center space-x-2 text-sm">
                          <input
                            type="checkbox"
                            checked={eventForm.sideCharacterIds.includes(person.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setEventForm({
                                  ...eventForm,
                                  sideCharacterIds: [...eventForm.sideCharacterIds, person.id]
                                });
                              } else {
                                setEventForm({
                                  ...eventForm,
                                  sideCharacterIds: eventForm.sideCharacterIds.filter(id => id !== person.id)
                                });
                              }
                            }}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-gray-700">
                            {person.name} {person.nickname ? `(${person.nickname})` : ''}
                          </span>
                        </label>
                      ))}
                  </div>
                </div>

                {/* Images */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Event Images</h3>

                  {eventForm.images.map((image, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 mb-4">
                      <div className="flex items-start gap-3">
                        <div className="flex-1">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, index, 'event')}
                            disabled={uploadingImages[`event-${index}`]}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                          />

                          {uploadingImages[`event-${index}`] && (
                            <div className="mt-2 flex items-center text-sm text-blue-600">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                              Uploading...
                            </div>
                          )}

                          {image && image.startsWith('http') && (
                            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                              <div className="flex items-center gap-3">
                                <img
                                  src={image}
                                  alt="Event image"
                                  className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                                />
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 mb-1">Image uploaded successfully</p>
                                  <a
                                    href={image}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-blue-600 hover:text-blue-800 underline break-all"
                                  >
                                    View full image
                                  </a>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {eventForm.images.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeArrayField('images', index, setEventForm, eventForm)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Remove image"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => addArrayField('images', setEventForm, eventForm)}
                    className="inline-flex items-center px-3 py-2 text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <span className="mr-1">+</span>
                    Add Image
                  </button>
                </div>

                {/* Tags */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Tags
                  </label>

                  {eventForm.tags.map((tag, index) => (
                    <div key={index} className="flex gap-2 mb-3">
                      <input
                        type="text"
                        placeholder="Enter tag"
                        value={tag}
                        onChange={(e) => updateArrayField('tags', index, e.target.value, setEventForm, eventForm)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                      />
                      {eventForm.tags.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeArrayField('tags', index, setEventForm, eventForm)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove tag"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => addArrayField('tags', setEventForm, eventForm)}
                    className="inline-flex items-center px-3 py-2 text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <span className="mr-1">+</span>
                    Add Tag
                  </button>
                </div>

                {/* Featured */}
                <div className="border-t border-gray-200 pt-4">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={eventForm.isFeatured}
                      onChange={(e) => setEventForm({ ...eventForm, isFeatured: e.target.checked })}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Featured Event</span>
                    <span className="text-xs text-gray-500">(Will be highlighted in the timeline)</span>
                  </label>
                </div>

                <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEventModal(false);
                      setEditingEvent(null);
                      resetEventForm();
                    }}
                    className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading || Object.values(uploadingImages).some(Boolean)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                  >
                    {loading ? (
                      <span className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Saving...
                      </span>
                    ) : (
                      editingEvent ? 'Update Event' : 'Create Event'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;