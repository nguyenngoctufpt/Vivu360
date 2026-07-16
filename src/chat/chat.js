import React, { useState, useMemo, useRef, useEffect } from 'react';
import { View, Text, Image, Pressable, ScrollView, StyleSheet, TextInput, Modal, Dimensions, Alert, Platform, StatusBar } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import {
  X,
  Plus,
  Users,
  Sparkles,
  Send,
  MessageCircle,
  Award,
  Smile,
  Info,
  Paperclip,
  Camera,
  Check,
  CheckCheck,
  ChevronLeft,
  MapPin,
  ListChecks,
  BarChart3,
  Bot
} from 'lucide-react-native';

import { UserProfileModal } from '../social';
import {
  getGroups,
  createGroup as apiCreateGroup,
  addGroupMember,
  removeGroupMember,
  generateUserId,
  getLocations,
  createLocation,
  getChecklists,
  createChecklist,
  getPolls,
  createPoll,
  getAIChats,
  createAIChat,
  sendAIChatMessage,
  sendAIInstantMessage,
  votePoll,
  getItineraries,
  createItinerary,
  likeLocation,
} from '../api/groupsApi';

const { width, height } = Dimensions.get('window');
const GROUP_STORAGE_KEY = 'vivu360.groups';
const GROUP_OWNER_STORAGE_KEY = 'vivu360.groupOwners';

const getUserAvatarByName = (name) => {
  if (!name) return 'https://i.pravatar.cc/150?img=11';
  if (name === 'Thanh Hằng') return 'https://i.pravatar.cc/150?img=47';
  if (name === 'Trần Nam') return 'https://i.pravatar.cc/150?img=12';
  if (name === 'Quốc Bảo') return 'https://i.pravatar.cc/150?img=33';
  if (name === 'Linh Chi') return 'https://i.pravatar.cc/150?img=26';
  if (name === 'Minh Trang') return 'https://i.pravatar.cc/150?img=48';
  if (name === 'Duy Mạnh') return 'https://i.pravatar.cc/150?img=15';
  if (name === 'Mai Phương') return 'https://i.pravatar.cc/150?img=28';
  if (name === 'Hoàng Anh') return 'https://i.pravatar.cc/150?img=18';
  if (name === 'Tuấn Đạt') return 'https://i.pravatar.cc/150?img=14';
  
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const imgIndex = Math.abs(hash % 70) + 1;
  return `https://i.pravatar.cc/150?img=${imgIndex}`;
};

const getUserLevelByName = (name) => {
  if (name === 'Thanh Hằng') return 'Cấp 12';
  if (name === 'Quốc Bảo') return 'Cấp 15';
  if (name === 'Khánh An') return 'Cấp 9';
  if (name === 'Duy Mạnh') return 'Cấp 10';
  if (name === 'Minh Trang') return 'Cấp 11';
  if (name === 'Mai Phương') return 'Cấp 8';
  if (name === 'Hoàng Anh') return 'Cấp 14';
  if (name === 'Tuấn Đạt') return 'Cấp 7';
  
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return `Cấp ${Math.abs(hash % 12) + 3}`;
};

const getFormattedMsgTime = (msgId) => {
  if (!msgId || msgId < 10000000000) {
    return '10:24';
  }
  try {
    const d = new Date(msgId);
    const h = String(d.getHours()).padStart(2, '0');
    const m = String(d.getMinutes()).padStart(2, '0');
    return `${h}:${m}`;
  } catch (e) {
    return 'Vừa xong';
  }
};

const getUserRankColors = (name) => {
  const lvl = getUserLevelByName(name);
  const levelNum = parseInt(lvl.replace(/[^0-9]/g, ''), 10) || 1;
  if (levelNum >= 12) {
    return {
      colors: ['#eab308', '#ca8a04'],
      textColor: '#ffffff',
      iconColor: '#fef08a'
    };
  } else if (levelNum >= 8) {
    return {
      colors: ['#94a3b8', '#475569'],
      textColor: '#ffffff',
      iconColor: '#cbd5e1'
    };
  } else {
    return {
      colors: ['#b45309', '#78350f'],
      textColor: '#ffffff',
      iconColor: '#fed7aa'
    };
  }
};

const isValidObjectId = (value) => {
  if (!value) return false;
  return /^[a-fA-F0-9]{24}$/.test(String(value));
};

const getTagColors = (tag, isDarkMode) => {
  const cleanTag = tag.trim().toLowerCase();
  if (cleanTag.includes('sapa') || cleanTag.includes('phượt')) {
    return {
      bg: isDarkMode ? 'rgba(239, 68, 68, 0.15)' : 'rgba(239, 68, 68, 0.08)',
      border: isDarkMode ? 'rgba(239, 68, 68, 0.3)' : 'rgba(239, 68, 68, 0.15)',
      text: '#ef4444'
    };
  }
  if (cleanTag.includes('ẩm thực') || cleanTag.includes('khách sạn') || cleanTag.includes('homestay')) {
    return {
      bg: isDarkMode ? 'rgba(245, 158, 11, 0.15)' : 'rgba(245, 158, 11, 0.08)',
      border: isDarkMode ? 'rgba(245, 158, 11, 0.3)' : 'rgba(245, 158, 11, 0.15)',
      text: '#f59e0b'
    };
  }
  if (cleanTag.includes('đà nẵng') || cleanTag.includes('hội an') || cleanTag.includes('kết bạn') || cleanTag.includes('ghép xe')) {
    return {
      bg: isDarkMode ? 'rgba(16, 185, 129, 0.15)' : 'rgba(16, 185, 129, 0.08)',
      border: isDarkMode ? 'rgba(16, 185, 129, 0.3)' : 'rgba(16, 185, 129, 0.15)',
      text: '#10b981'
    };
  }
  return {
    bg: isDarkMode ? 'rgba(59, 130, 246, 0.15)' : 'rgba(59, 130, 246, 0.06)',
    border: isDarkMode ? 'rgba(59, 130, 246, 0.3)' : 'rgba(59, 130, 246, 0.15)',
    text: '#3b82f6'
  };
};

const initialGroups = [
  {
    id: 1,
    name: 'Hội Săn Mây Sa Pa 2026',
    tag: 'Sapa / Phượt',
    members: 342,
    image: 'https://images.unsplash.com/photo-1504893524553-b855bce32c67?auto=format&fit=crop&w=300&q=80',
    lastMessage: 'Minh Trang: Ngày mai có ai lên đỉnh đèo Ô Quy Hồ ngắm bình minh không?',
    messages: [
      { id: 1, user: 'Duy Mạnh', text: 'Dự báo mai mây dày lắm đó mn.' },
      { id: 2, user: 'Minh Trang', text: 'Ngày mai có ai lên đỉnh đèo Ô Quy Hồ ngắm bình minh không?' }
    ]
  },
  {
    id: 2,
    name: 'Kinh Nghiệm Phú Quốc Tự Túc',
    tag: 'Ẩm thực / Khách sạn',
    members: 1205,
    image: 'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=300&q=80',
    lastMessage: 'Hoàng Anh: Mọi người ăn ghẹ ở Hàm Ninh nhớ chọn quán ven bè ăn tươi hơn nhé.',
    messages: [
      { id: 1, user: 'Mai Phương', text: 'Ghẹ Hàm Ninh đang vào mùa ngon lắm ạ.' },
      { id: 2, user: 'Hoàng Anh', text: 'Mọi người ăn ghẹ ở Hàm Ninh nhớ chọn quán ven bè ăn tươi hơn nhé.' }
    ]
  },
  {
    id: 3,
    name: 'Đồng Hành Đà Nẵng - Hội An',
    tag: 'Kết bạn / Ghép xe',
    members: 184,
    image: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=300&q=80',
    lastMessage: 'Tuấn Đạt: Nhóm mình còn trống 2 chỗ đi Bà Nà Hills sáng thứ 5, ai đi cùng không?',
    messages: [
      { id: 1, user: 'Tuấn Đạt', text: 'Nhóm mình còn trống 2 chỗ đi Bà Nà Hills sáng thứ 5, ai đi cùng không?' }
    ]
  }
];

export function ChatScreen({ isDarkMode, theme, currentUser, onNavigateToTab, prevScreen }) {
  const [groups, setGroups] = useState(initialGroups);
  const [groupModalVisible, setGroupModalVisible] = useState(false);
  const [chatModalVisible, setChatModalVisible] = useState(false);
  const [isLoadingGroups, setIsLoadingGroups] = useState(false);
  const [aiChatId, setAiChatId] = useState(null);

  // Form State
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupTag, setNewGroupTag] = useState('');

  // Active Chat State
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const [showMemberManagement, setShowMemberManagement] = useState(false);
  const [groupOwnerMap, setGroupOwnerMap] = useState({});

  // User profile modal state
  const [targetUsername, setTargetUsername] = useState('');
  const [profileModalVisible, setProfileModalVisible] = useState(false);

  const [groupError, setGroupError] = useState('');
  const [groupsError, setGroupsError] = useState('');
  const [memberInput, setMemberInput] = useState('');
  const [memberActionError, setMemberActionError] = useState('');
  const [memberActionSuccess, setMemberActionSuccess] = useState('');
  const [composerModalVisible, setComposerModalVisible] = useState(false);
  const [composerMode, setComposerMode] = useState(null);
  const [sharedResources, setSharedResources] = useState({
    locations: [],
    checklists: [],
    polls: [],
    aiChats: [],
    itineraries: [],
  });
  const [isLoadingSharedResources, setIsLoadingSharedResources] = useState(false);
  const [composerForm, setComposerForm] = useState({
    location: '',
    detail: '',
    checklist: ['', ''],
    pollTitle: '',
    pollOptions: ['', ''],
    itineraryTitle: '',
    itineraryDays: '1',
    itineraryDescription: '',
    itineraryActivities: ['', ''],
    aiPrompt: '',
  });
  const [pollSelections, setPollSelections] = useState({});
  const messageStreamRef = useRef(null);

  const currentUserId = useMemo(
    () => currentUser?._id?.toString() || generateUserId(currentUser?.email || currentUser?.name),
    [currentUser?._id, currentUser?.email, currentUser?.name]
  );
  const currentUserName = useMemo(
    () => currentUser?.name || 'Bạn',
    [currentUser?.name]
  );

  const normalizeMemberId = (member) => {
    if (!member) return null;
    if (typeof member === 'string') return member;
    if (member._id) return member._id.toString();
    return String(member);
  };

  const getCurrentUserIdentityCandidates = () => {
    const values = [
      currentUser?._id?.toString(),
      currentUser?.uid,
      currentUser?.id,
      currentUser?.email,
      currentUser?.name,
      currentUserId,
    ];

    return values
      .filter(Boolean)
      .map((value) => String(value).trim())
      .filter((value) => value.length > 0);
  };

  const matchesCurrentUserIdentity = (candidate) => {
    if (!candidate) return false;

    if (typeof candidate === 'object') {
      const objectValues = [
        candidate._id,
        candidate.id,
        candidate.uid,
        candidate.email,
        candidate.name,
        candidate.username,
        candidate.ownerId,
        candidate.ownerEmail,
        candidate.ownerName,
      ];
      return objectValues.some((value) => getCurrentUserIdentityCandidates().includes(String(value).trim()));
    }

    return getCurrentUserIdentityCandidates().includes(String(candidate).trim());
  };

  const getMemberLabel = (member) => {
    if (!member) return 'Thành viên ẩn';
    if (typeof member === 'string') return member;
    return member.name || member.username || member._id?.toString() || 'Thành viên ẩn';
  };

  const isGroupMember = (group) => {
    if (!group?.memberList?.length) return false;
    return group.memberList.some((member) => {
      if (!member) return false;
      return matchesCurrentUserIdentity(member);
    });
  };

  const isGroupCreator = (group) => {
    if (!group) return false;

    const candidates = [
      group.creatorId,
      group.createdBy,
      group.creator?.id,
      group.creator?._id,
      group.creator?.email,
      group.creator?.name,
      group.creator?.username,
      group.creator,
      group.memberList?.[0],
      group.members?.[0],
    ];

    return candidates.some((candidate) => matchesCurrentUserIdentity(candidate));
  };

  const isCurrentMember = isGroupMember(selectedGroup);
  const isCurrentGroupCreator = isGroupCreator(selectedGroup);

  const persistGroups = async (nextGroups) => {
    try {
      await AsyncStorage.setItem(GROUP_STORAGE_KEY, JSON.stringify(nextGroups));
    } catch (error) {
      console.warn('Failed to save groups', error);
    }
  };

  const persistGroupOwnerMap = async (nextMap) => {
    try {
      await AsyncStorage.setItem(GROUP_OWNER_STORAGE_KEY, JSON.stringify(nextMap));
    } catch (error) {
      console.warn('Failed to save group owner map', error);
    }
  };

  const mergeGroups = (storedGroups = [], remoteGroups = []) => {
    const storedMap = new Map((storedGroups || []).map((group) => [group.id || group._id, group]));
    return remoteGroups.map((group) => {
      const existing = storedMap.get(group.id || group._id);
      if (!existing) return group;
      return {
        ...group,
        messages: existing.messages || group.messages || [],
        lastMessage: existing.lastMessage || group.lastMessage,
        memberList: existing.memberList || group.memberList || [],
        memberIds: existing.memberIds || group.memberIds || [],
        creator: existing.creator || group.creator,
        creatorId: existing.creatorId || group.creatorId,
      };
    });
  };

  const updateGroupOwnerMap = (groupId, ownerId) => {
    if (!groupId) return;
    setGroupOwnerMap((prev) => {
      const next = { ...prev };
      if (ownerId) {
        next[groupId] = {
          id: currentUserId,
          email: currentUser?.email,
          name: currentUser?.name,
          _id: currentUser?._id?.toString(),
        };
      } else {
        delete next[groupId];
      }
      void persistGroupOwnerMap(next);
      return next;
    });
  };

  const normalizeGroupData = (group, forceOwner = false) => {
    const groupId = group?._id || group?.id;
    const memberList = Array.isArray(group?.memberList) ? group.memberList : Array.isArray(group?.members) ? group.members : [];
    const memberIds = memberList.map(normalizeMemberId).filter(Boolean);
    const hasCurrentUserAsMember = memberIds.some((memberId) => matchesCurrentUserIdentity(memberId));
    const persistedOwner = groupId ? groupOwnerMap[groupId] : null;
    const persistedOwnerMatches = persistedOwner ? matchesCurrentUserIdentity(persistedOwner) : false;
    const explicitOwnerMatches = [
      group?.creatorId,
      group?.createdBy,
      persistedOwner?.id,
      persistedOwner?.ownerId,
      group?.creator?.id,
      group?.creator?._id,
      group?.creator?.email,
      group?.creator?.name,
      group?.creator?.username,
      normalizeMemberId(group?.creator),
      normalizeMemberId(group?.creator?._id),
      normalizeMemberId(group?.creator?.id),
    ].some((value) => Boolean(value) && String(value).trim() === String(currentUserId).trim());
    const shouldForceOwner = forceOwner || explicitOwnerMatches || persistedOwnerMatches || (!group?.creatorId && !group?.createdBy && !group?.creator && !group?.creator?._id && !group?.creator?.id && hasCurrentUserAsMember);

    const creatorId = shouldForceOwner
      ? currentUserId
      : (persistedOwner?.id || persistedOwner?.ownerId || group?.creatorId || group?.createdBy || normalizeMemberId(group?.creator) || normalizeMemberId(group?.creator?._id) || normalizeMemberId(group?.creator?.id) || memberIds[0] || currentUserId);

    return {
      id: groupId,
      name: group?.name || 'Nhóm trò chuyện',
      tag: group?.tag || 'Du lịch',
      members: memberIds.length || group?.members?.length || 0,
      image: group?.creator?.image || group?.image || 'https://images.unsplash.com/photo-1504893524553-b855bce32c67?auto=format&fit=crop&w=300&q=80',
      lastMessage: group?.lastMessage || 'Nhóm vừa được tạo',
      messages: group?.messages || [],
      creator: shouldForceOwner ? currentUser : (group?.creator || null),
      creatorId,
      memberList,
      memberIds,
    };
  };

  useEffect(() => {
    let mounted = true;
    const loadStoredData = async () => {
      try {
        const [groupsRaw, ownerRaw] = await Promise.all([
          AsyncStorage.getItem(GROUP_STORAGE_KEY),
          AsyncStorage.getItem(GROUP_OWNER_STORAGE_KEY),
        ]);

        if (mounted) {
          const storedGroups = groupsRaw ? JSON.parse(groupsRaw) : [];
          if (storedGroups.length) {
            setGroups(storedGroups);
          }
          setGroupOwnerMap(ownerRaw ? JSON.parse(ownerRaw) : {});
        }
      } catch (error) {
        console.warn('Failed to load stored group data', error);
      }
    };

    loadStoredData();
    return () => { mounted = false; };
  }, []);

  const handleJoinGroupDirect = async (group) => {
    if (!group) return;
    if (isGroupMember(group)) {
      Alert.alert('Bạn đã là thành viên', 'Bạn đã tham gia nhóm này rồi.');
      return;
    }

    try {
      const updated = await addGroupMember(group.id, currentUserId);
      const normalized = normalizeGroupData({
        ...updated,
        memberList: updated.members || group.memberList || [],
        members: updated.members || group.memberList || [],
        image: updated.creator?.image || group.image,
        lastMessage: group.lastMessage,
        messages: group.messages || [],
      }, true);
      if (normalized.id) {
        updateGroupOwnerMap(normalized.id, currentUserId);
      }
      setGroups((prev) => {
        const nextGroups = prev.map((item) => (item.id === group.id ? normalized : item));
        void persistGroups(nextGroups);
        return nextGroups;
      });
      setSelectedGroup(normalized);
      Alert.alert('Thành công', 'Bạn đã tham gia vào nhóm.');
    } catch (error) {
      Alert.alert('Lỗi', error.message);
    }
  };

  // Load groups from backend
  useEffect(() => {
    let mounted = true;
    const loadGroups = async () => {
      setIsLoadingGroups(true);
      try {
        const remoteGroups = await getGroups();
        if (mounted) {
          const storedRaw = await AsyncStorage.getItem(GROUP_STORAGE_KEY);
          const storedGroups = storedRaw ? JSON.parse(storedRaw) : [];
          const mergedGroups = mergeGroups(storedGroups, remoteGroups).map((group) => normalizeGroupData(group, false));
          setGroups(mergedGroups);
          void persistGroups(mergedGroups);
          setGroupsError('');
        }
      } catch (error) {
        if (mounted) {
          setGroupsError(error.message);
        }
      } finally {
        if (mounted) setIsLoadingGroups(false);
      }
    };
    loadGroups();
    return () => { mounted = false; };
  }, [currentUserId, groupOwnerMap]);

  // Scroll to bottom of message stream when chat opens or messages change
  useEffect(() => {
    if (chatModalVisible && messageStreamRef.current) {
      setTimeout(() => {
        messageStreamRef.current.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [chatModalVisible, selectedGroup?.messages?.length]);

  useEffect(() => {
    let mounted = true;

    const loadSharedResources = async () => {
      if (!selectedGroup?.id) {
        if (mounted) {
          setSharedResources({ locations: [], checklists: [], polls: [], aiChats: [], itineraries: [] });
        }
        return;
      }

      setIsLoadingSharedResources(true);
      try {
        const [locations, checklists, polls, aiChats, itineraries] = await Promise.all([
          getLocations({ groupId: isValidObjectId(selectedGroup.id) ? selectedGroup.id : undefined, userId: currentUserId }),
          getChecklists({ groupId: isValidObjectId(selectedGroup.id) ? selectedGroup.id : undefined, userId: currentUserId }),
          getPolls({ groupId: isValidObjectId(selectedGroup.id) ? selectedGroup.id : undefined, userId: currentUserId }),
          getAIChats({ userId: currentUserId }),
          getItineraries({ groupId: isValidObjectId(selectedGroup.id) ? selectedGroup.id : undefined, userId: currentUserId }),
        ]);

        if (mounted) {
          const aiChatsList = Array.isArray(aiChats) ? aiChats : [];
          const groupAIChat = aiChatsList.find(chat => {
            const chatGroupId = chat?.groupId?._id || chat?.groupId || chat?.group;
            return chatGroupId === selectedGroup.id || chatGroupId?.toString() === selectedGroup.id?.toString();
          });
          
          if (groupAIChat) {
            setAiChatId(groupAIChat._id || groupAIChat.id);
          }
          
          const filteredAIChats = Array.isArray(aiChats)
            ? aiChats.filter((chat) => {
                const groupId = chat?.groupId;
                return !groupId || groupId === selectedGroup.id || groupId?._id === selectedGroup.id || groupId?.id === selectedGroup.id;
              })
            : [];

          setSharedResources({
            locations: Array.isArray(locations) ? locations : [],
            checklists: Array.isArray(checklists) ? checklists : [],
            polls: Array.isArray(polls) ? polls : [],
            aiChats: filteredAIChats,
            itineraries: Array.isArray(itineraries) ? itineraries : [],
          });
        }
      } catch (error) {
        if (mounted) {
          setSharedResources({ locations: [], checklists: [], polls: [], aiChats: [], itineraries: [] });
        }
      } finally {
        if (mounted) {
          setIsLoadingSharedResources(false);
        }
      }
    };

    loadSharedResources();
    return () => {
      mounted = false;
    };
  }, [selectedGroup?.id, currentUserId]);

  // Submit Group
  const handleSubmitGroup = async () => {
    if (!newGroupName.trim()) return;

    const creatorId = currentUserId;

    const newGroupObj = {
      name: newGroupName,
      tag: newGroupTag.trim() || 'Du lịch',
      creator: creatorId,
      members: [creatorId],
    };

    try {
      const created = await apiCreateGroup(newGroupObj);
      const groupData = normalizeGroupData({
        ...created,
        memberList: created.members || [],
        members: created.members || [],
        lastMessage: 'Hệ thống: Nhóm vừa được khởi tạo bởi bạn',
        messages: [],
      }, true);
      if (groupData.id) {
        updateGroupOwnerMap(groupData.id, currentUserId);
      }
      setGroups((prev) => {
        const nextGroups = [groupData, ...prev];
        void persistGroups(nextGroups);
        return nextGroups;
      });
      setNewGroupName('');
      setNewGroupTag('');
      setGroupModalVisible(false);
      setGroupError('');
    } catch (error) {
      setGroupError(error.message);
    }
  };

  const handleJoinGroup = async () => {
    if (!selectedGroup) return;
    if (isCurrentMember) {
      Alert.alert('Bạn đã là thành viên', 'Bạn đã tham gia nhóm này rồi.');
      return;
    }

    try {
      const updated = await addGroupMember(selectedGroup.id, currentUserId);
      const normalized = normalizeGroupData({
        ...updated,
        memberList: updated.members || selectedGroup.memberList || [],
        members: updated.members || selectedGroup.memberList || [],
        image: updated.creator?.image || selectedGroup.image,
        lastMessage: selectedGroup.lastMessage,
        messages: selectedGroup.messages || [],
      }, true);
      setGroups((prev) => prev.map((group) => (group.id === selectedGroup.id ? normalized : group)));
      setSelectedGroup(normalized);
      Alert.alert('Thành công', 'Bạn đã tham gia vào nhóm.');
    } catch (error) {
      Alert.alert('Lỗi', error.message);
    }
  };

  const handleAddMember = async () => {
    if (!selectedGroup) return;
    if (!memberInput.trim()) {
      setMemberActionError('Vui lòng nhập ID thành viên.');
      setMemberActionSuccess('');
      return;
    }
    setMemberActionError('');

    try {
      const updated = await addGroupMember(selectedGroup.id, memberInput.trim());
      const normalized = normalizeGroupData({
        ...updated,
        memberList: updated.members || selectedGroup.memberList || [],
        members: updated.members || selectedGroup.memberList || [],
        image: updated.creator?.image || selectedGroup.image,
        lastMessage: selectedGroup.lastMessage,
        messages: selectedGroup.messages || [],
      }, true);
      setGroups((prev) => {
        const nextGroups = prev.map((group) => (group.id === selectedGroup.id ? normalized : group));
        void persistGroups(nextGroups);
        return nextGroups;
      });
      setSelectedGroup(normalized);
      setMemberActionSuccess('Đã thêm thành viên thành công.');
      setMemberInput('');
    } catch (error) {
      setMemberActionError(error.message);
      setMemberActionSuccess('');
    }
  };

  const handleRemoveMember = async (member) => {
    if (!selectedGroup) return;
    const memberId = normalizeMemberId(member);
    if (!memberId) return;
    if (memberId === currentUserId) {
      Alert.alert('Lưu ý', 'Bạn có thể rời nhóm bằng nút Rời nhóm.');
      return;
    }

    try {
      const updated = await removeGroupMember(selectedGroup.id, memberId);
      const normalized = normalizeGroupData({
        ...updated,
        memberList: updated.members || selectedGroup.memberList || [],
        members: updated.members || selectedGroup.memberList || [],
        image: updated.creator?.image || selectedGroup.image,
        lastMessage: selectedGroup.lastMessage,
        messages: selectedGroup.messages || [],
      }, true);
      setGroups((prev) => {
        const nextGroups = prev.map((group) => (group.id === selectedGroup.id ? normalized : group));
        void persistGroups(nextGroups);
        return nextGroups;
      });
      setSelectedGroup(normalized);
      setMemberActionSuccess('Đã xóa thành viên.');
      setMemberActionError('');
    } catch (error) {
      setMemberActionError(error.message);
      setMemberActionSuccess('');
    }
  };

  const handleLeaveGroup = async () => {
    if (!selectedGroup) return;
    if (!isCurrentMember) {
      Alert.alert('Lỗi', 'Bạn chưa là thành viên nhóm này.');
      return;
    }

    try {
      const updated = await removeGroupMember(selectedGroup.id, currentUserId);
      const normalized = normalizeGroupData({
        ...updated,
        memberList: updated.members || selectedGroup.memberList || [],
        members: updated.members || selectedGroup.memberList || [],
        image: updated.creator?.image || selectedGroup.image,
        lastMessage: updated.lastMessage,
        messages: updated.messages || selectedGroup.messages || [],
      }, true);
      if (normalized.id) {
        updateGroupOwnerMap(normalized.id, currentUserId);
      }
      setGroups((prev) => {
        const nextGroups = prev.map((group) => (group.id === selectedGroup.id ? normalized : group));
        void persistGroups(nextGroups);
        return nextGroups;
      });
      setSelectedGroup(normalized);
      Alert.alert('Đã rời nhóm', 'Bạn đã rời nhóm này.');
    } catch (error) {
      Alert.alert('Lỗi', error.message);
    }
  };

  // Open Chat Room
  const handleOpenChat = (group) => {
    setSelectedGroup(normalizeGroupData(group, true));
    setMemberActionError('');
    setMemberActionSuccess('');
    setShowMemberManagement(false);
    setChatModalVisible(true);
  };

  const handleLikeLocation = (locationId) => {
    likeLocation(locationId, currentUserId).catch((error) => {
      Alert.alert('Lỗi', error.message);
    });
  };

  const handlePollVote = (pollId, optionId) => {
    votePoll(pollId, { userId: currentUserId, optionId }).catch((error) => {
      Alert.alert('Lỗi', error.message);
    });
  };

  const resetComposerForm = () => {
    setComposerForm({
      location: '',
      detail: '',
      checklist: ['', ''],
      pollTitle: '',
      pollOptions: ['', ''],
      itineraryTitle: '',
      itineraryDays: '1',
      itineraryDescription: '',
      itineraryActivities: ['', ''],
      aiPrompt: '',
    });
  };

  const openComposer = (mode) => {
    setComposerMode(mode);
    resetComposerForm();
    setComposerModalVisible(true);
  };

  const updateComposerField = (field, value) => {
    setComposerForm((prev) => ({ ...prev, [field]: value }));
  };

  const addChecklistItem = () => {
    setComposerForm((prev) => ({ ...prev, checklist: [...prev.checklist, ''] }));
  };

  const updateChecklistItem = (index, value) => {
    setComposerForm((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item, itemIndex) => (itemIndex === index ? value : item)),
    }));
  };

  const removeChecklistItem = (index) => {
    setComposerForm((prev) => ({
      ...prev,
      checklist: prev.checklist.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const addPollOption = () => {
    setComposerForm((prev) => ({ ...prev, pollOptions: [...prev.pollOptions, ''] }));
  };

  const updatePollOption = (index, value) => {
    setComposerForm((prev) => ({
      ...prev,
      pollOptions: prev.pollOptions.map((item, itemIndex) => (itemIndex === index ? value : item)),
    }));
  };

  const addItineraryActivity = () => {
    setComposerForm((prev) => ({ ...prev, itineraryActivities: [...prev.itineraryActivities, ''] }));
  };

  const updateItineraryActivity = (index, value) => {
    setComposerForm((prev) => ({
      ...prev,
      itineraryActivities: prev.itineraryActivities.map((item, itemIndex) => (itemIndex === index ? value : item)),
    }));
  };

  const removeItineraryActivity = (index) => {
    setComposerForm((prev) => ({
      ...prev,
      itineraryActivities: prev.itineraryActivities.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const appendMessageToCurrentGroup = (message) => {
    if (!selectedGroup) return;

    setGroups((prevGroups) => {
      const updatedGroups = prevGroups.map((group) => {
        if (group.id === selectedGroup.id) {
          const updatedMessages = [...(group.messages || []), message];
          return {
            ...group,
            lastMessage: `${message.user}: ${message.text || 'Đã chia sẻ nội dung'}`,
            messages: updatedMessages,
          };
        }
        return group;
      });
      void persistGroups(updatedGroups);
      return updatedGroups;
    });

    setSelectedGroup((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        lastMessage: `${message.user}: ${message.text || 'Đã chia sẻ nội dung'}`,
        messages: [...(prev.messages || []), message],
      };
    });
  };

  const handleSubmitComposer = async () => {
    if (!selectedGroup || !composerMode) return;

    if (composerMode === 'location') {
      const location = composerForm.location.trim();
      const detail = composerForm.detail.trim();
      if (!location) {
        Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên địa điểm.');
        return;
      }

      try {
        const payload = {
          title: location,
          description: detail || 'Địa điểm được chia sẻ từ nhóm chat',
          latitude: 16.0471,
          longitude: 108.2062,
          address: location,
          category: 'other',
          image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80',
          sharedBy: currentUserId,
          sharedWith: [currentUserId],
        };

        if (isValidObjectId(selectedGroup.id)) {
          payload.group = selectedGroup.id;
        }

        const createdLocation = await createLocation(payload);
        const newMessage = {
          id: createdLocation?._id || Date.now(),
          user: currentUserName,
          text: `${location}${detail ? ` — ${detail}` : ''}`,
          type: 'location',
          payload: { location, detail, apiId: createdLocation?._id || null },
        };
        appendMessageToCurrentGroup(newMessage);
        setComposerModalVisible(false);
        setComposerMode(null);
        resetComposerForm();
      } catch (error) {
        Alert.alert('Lỗi kết nối', error.message || 'Không thể chia sẻ địa điểm');
      }
      return;
    }

    if (composerMode === 'checklist') {
      const items = composerForm.checklist.map((item) => item.trim()).filter(Boolean);
      if (!items.length) {
        Alert.alert('Thiếu thông tin', 'Vui lòng nhập ít nhất một việc cần làm.');
        return;
      }

      try {
        const payload = {
          title: 'Checklist chuyến đi',
          description: 'Danh sách việc cần làm từ nhóm chat',
          createdBy: currentUserId,
          items: items.map((item) => ({ title: item, completed: false, priority: 'medium' })),
          sharedWith: [currentUserId],
        };

        if (isValidObjectId(selectedGroup.id)) {
          payload.group = selectedGroup.id;
        }

        const createdChecklist = await createChecklist(payload);
        const newMessage = {
          id: createdChecklist?._id || Date.now(),
          user: currentUserName,
          text: 'Checklist chuyến đi',
          type: 'checklist',
          payload: { title: 'Checklist chuyến đi', items, apiId: createdChecklist?._id || null },
        };
        appendMessageToCurrentGroup(newMessage);
        setComposerModalVisible(false);
        setComposerMode(null);
        resetComposerForm();
      } catch (error) {
        Alert.alert('Lỗi kết nối', error.message || 'Không thể tạo checklist');
      }
      return;
    }

    if (composerMode === 'poll') {
      const title = composerForm.pollTitle.trim();
      const options = composerForm.pollOptions.map((item) => item.trim()).filter(Boolean);
      if (!title || options.length < 2) {
        Alert.alert('Thiếu thông tin', 'Vui lòng nhập tiêu đề và ít nhất 2 lựa chọn.');
        return;
      }

      try {
        const payload = {
          question: title,
          description: 'Bình chọn từ nhóm chat',
          createdBy: currentUserId,
          options,
          sharedWith: [currentUserId],
        };

        if (isValidObjectId(selectedGroup.id)) {
          payload.group = selectedGroup.id;
        }

        const createdPoll = await createPoll(payload);
        const newMessage = {
          id: createdPoll?._id || Date.now(),
          user: currentUserName,
          text: title,
          type: 'poll',
          payload: { title, options, apiId: createdPoll?._id || null },
        };
        appendMessageToCurrentGroup(newMessage);
        setComposerModalVisible(false);
        setComposerMode(null);
        resetComposerForm();
      } catch (error) {
        Alert.alert('Lỗi kết nối', error.message || 'Không thể tạo poll');
      }
      return;
    }

    if (composerMode === 'itinerary') {
      const title = composerForm.itineraryTitle.trim();
      const days = parseInt(composerForm.itineraryDays, 10) || 1;
      const activities = composerForm.itineraryActivities.map((item) => item.trim()).filter(Boolean);
      const description = composerForm.itineraryDescription.trim();

      if (!title || !activities.length) {
        Alert.alert('Thiếu thông tin', 'Vui lòng nhập tiêu đề và ít nhất một hoạt động.');
        return;
      }

      try {
        const payload = {
          title,
          days,
          description: description || `Lịch trình ${days} ngày từ nhóm chat`,
          createdBy: currentUserId,
          activities: activities.map((activity) => ({ description: activity, day: 1 })),
          sharedWith: [currentUserId],
        };

        if (isValidObjectId(selectedGroup.id)) {
          payload.group = selectedGroup.id;
        }

        const createdItinerary = await createItinerary(payload);
        const newMessage = {
          id: createdItinerary?._id || Date.now(),
          user: currentUserName,
          text: `Lịch trình ${days} ngày: ${title}`,
          type: 'itinerary',
          payload: {
            title,
            days,
            activities,
            apiId: createdItinerary?._id || null,
          },
        };
        appendMessageToCurrentGroup(newMessage);
        setComposerModalVisible(false);
        setComposerMode(null);
        resetComposerForm();
      } catch (error) {
        Alert.alert('Lỗi kết nối', error.message || 'Không thể tạo lịch trình');
      }
      return;
    }

    if (composerMode === 'ai') {
      const prompt = composerForm.aiPrompt.trim();
      if (!prompt) {
        Alert.alert('Thiếu thông tin', 'Vui lòng nhập câu hỏi cho trợ lý AI.');
        return;
      }

      try {
        let chatId = aiChatId;

        // Nếu chưa có AI Chat cho nhóm này, tạo mới
        if (!chatId) {
          const newChat = await createAIChat({
            userId: currentUserId,
            groupId: selectedGroup.id,
            topic: `Hỏi đáp du lịch - ${selectedGroup.name}`,
            title: `Chat AI - ${selectedGroup.name}`,
          });
          chatId = newChat._id || newChat.id;
          setAiChatId(chatId);
        }

        // Gửi tin nhắn và nhận phản hồi từ backend (đã lưu cả hai tin)
        const updatedChat = await sendAIChatMessage(chatId, { userMessage: prompt });

        // Lấy tin nhắn mới nhất từ phản hồi (hoặc từ updatedChat.messages)
        const messages = updatedChat.messages || [];
        const lastUserMsg = messages[messages.length - 2]; // tin nhắn user vừa gửi
        const lastAIMsg = messages[messages.length - 1];   // phản hồi AI

        // Append cả hai tin nhắn vào group messages
        if (lastUserMsg) {
          appendMessageToCurrentGroup({
            id: Date.now(),
            user: currentUserName,
            text: lastUserMsg.content,
            type: 'text',
          });
        }
        if (lastAIMsg) {
          appendMessageToCurrentGroup({
            id: Date.now() + 1,
            user: 'AI Assistant',
            text: lastAIMsg.content,
            type: 'ai',
            payload: {
              prompt: prompt,
              suggestion: lastAIMsg.content,
              chatId: chatId,
            },
          });
        }

        setComposerModalVisible(false);
        setComposerMode(null);
        resetComposerForm();
      } catch (error) {
        Alert.alert('Lỗi kết nối', error.message || 'Không thể kết nối trợ lý AI');
      }
    }
  };

  const handleVotePoll = (msgId, optionValue) => {
    setPollSelections((prev) => ({ ...prev, [msgId]: optionValue }));
  };

  // Send Chat message
  const handleSendChatMessage = () => {
    if (!chatInput.trim() || !selectedGroup) return;

    const newMessage = {
      id: Date.now(),
      user: currentUserName,
      text: chatInput
    };

    appendMessageToCurrentGroup(newMessage);
    setChatInput('');
  };

  // Open User Profile view modal
  const handleOpenUserProfile = (username) => {
    setTargetUsername(username);
    setProfileModalVisible(true);
  };

  const renderSharedResources = () => {
    const hasResources = sharedResources.locations.length || sharedResources.checklists.length || sharedResources.polls.length || sharedResources.aiChats.length || sharedResources.itineraries.length;

    if (!hasResources && !isLoadingSharedResources) {
      return null;
    }

    return (
      <View style={[styles.resourceSection, { backgroundColor: isDarkMode ? 'rgba(15, 23, 42, 0.6)' : 'rgba(248, 250, 252, 0.95)', borderColor: theme.border }]}> 
        <Text style={[styles.resourceSectionTitle, { color: theme.textPrimary }]}>Tài nguyên từ API</Text>
        {isLoadingSharedResources ? (
          <Text style={[styles.resourceCardMeta, { color: theme.textSecondary }]}>Đang tải dữ liệu từ server...</Text>
        ) : null}

        {sharedResources.locations.slice(0, 2).map((location) => (
          <View key={`location-${location._id || location.id}`} style={[styles.resourceCard, { backgroundColor: isDarkMode ? 'rgba(59, 130, 246, 0.12)' : 'rgba(59, 130, 246, 0.06)', borderColor: isDarkMode ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.12)' }]}> 
            <View style={styles.resourceCardHeader}>
              <MapPin size={12} color="#3b82f6" />
              <Text style={[styles.resourceCardTitle, { color: theme.textPrimary }]}>{location.title || 'Địa điểm'}</Text>
            </View>
            <Text style={[styles.resourceCardMeta, { color: theme.textSecondary }]}>{location.address || location.description || 'Địa điểm được chia sẻ'}</Text>
          </View>
        ))}

        {sharedResources.checklists.slice(0, 2).map((checklist) => (
          <View key={`checklist-${checklist._id || checklist.id}`} style={[styles.resourceCard, { backgroundColor: isDarkMode ? 'rgba(16, 185, 129, 0.12)' : 'rgba(16, 185, 129, 0.06)', borderColor: isDarkMode ? 'rgba(16, 185, 129, 0.2)' : 'rgba(16, 185, 129, 0.12)' }]}> 
            <View style={styles.resourceCardHeader}>
              <ListChecks size={12} color="#10b981" />
              <Text style={[styles.resourceCardTitle, { color: theme.textPrimary }]}>{checklist.title || 'Checklist'}</Text>
            </View>
            <Text style={[styles.resourceCardMeta, { color: theme.textSecondary }]}>{Array.isArray(checklist.items) ? `${checklist.items.length} mục` : 'Checklist từ API'}</Text>
          </View>
        ))}

        {sharedResources.polls.slice(0, 2).map((poll) => (
          <View key={`poll-${poll._id || poll.id}`} style={[styles.resourceCard, { backgroundColor: isDarkMode ? 'rgba(245, 158, 11, 0.12)' : 'rgba(245, 158, 11, 0.06)', borderColor: isDarkMode ? 'rgba(245, 158, 11, 0.2)' : 'rgba(245, 158, 11, 0.12)' }]}> 
            <View style={styles.resourceCardHeader}>
              <BarChart3 size={12} color="#f59e0b" />
              <Text style={[styles.resourceCardTitle, { color: theme.textPrimary }]}>{poll.question || poll.title || 'Bình chọn'}</Text>
            </View>
            <Text style={[styles.resourceCardMeta, { color: theme.textSecondary }]}>{Array.isArray(poll.options) ? `${poll.options.length} lựa chọn` : 'Poll từ API'}</Text>
          </View>
        ))}

        {sharedResources.itineraries.slice(0, 2).map((itinerary) => (
          <View key={`itinerary-${itinerary._id || itinerary.id}`} style={[styles.resourceCard, { backgroundColor: isDarkMode ? 'rgba(236, 72, 153, 0.12)' : 'rgba(236, 72, 153, 0.06)', borderColor: isDarkMode ? 'rgba(236, 72, 153, 0.2)' : 'rgba(236, 72, 153, 0.12)' }]}> 
            <View style={styles.resourceCardHeader}>
              <MapPin size={12} color="#ec4899" />
              <Text style={[styles.resourceCardTitle, { color: theme.textPrimary }]}>{itinerary.title || 'Lịch trình'}</Text>
            </View>
            <Text style={[styles.resourceCardMeta, { color: theme.textSecondary }]}>{itinerary.days || 1} ngày - {Array.isArray(itinerary.activities) ? `${itinerary.activities.length} hoạt động` : 'Lịch trình từ API'}</Text>
          </View>
        ))}

        {sharedResources.aiChats.slice(0, 2).map((chat) => (
          <View key={`ai-${chat._id || chat.id}`} style={[styles.resourceCard, { backgroundColor: isDarkMode ? 'rgba(139, 92, 246, 0.12)' : 'rgba(139, 92, 246, 0.06)', borderColor: isDarkMode ? 'rgba(139, 92, 246, 0.2)' : 'rgba(139, 92, 246, 0.12)' }]}> 
            <View style={styles.resourceCardHeader}>
              <Bot size={12} color="#8b5cf6" />
              <Text style={[styles.resourceCardTitle, { color: theme.textPrimary }]}>{chat.title || chat.topic || 'Trợ lý AI'}</Text>
            </View>
            <Text style={[styles.resourceCardMeta, { color: theme.textSecondary }]}>{Array.isArray(chat.messages) ? `${chat.messages.length} tin nhắn` : 'Cuộc trò chuyện AI'}</Text>
          </View>
        ))}
      </View>
    );
  };

  const renderMessageContent = (msg, isMe, msgTime) => {
    if (msg.type === 'location') {
      const location = msg.payload?.location || 'Địa điểm';
      const detail = msg.payload?.detail || 'Đã chia sẻ vị trí.';
      return (
        <View style={isMe ? styles.meCardWrap : styles.otherCardWrap}>
          <View style={[styles.msgBubble, isMe ? styles.msgBubbleMe : styles.msgBubbleOther, styles.richCard, { backgroundColor: isMe ? 'rgba(255,255,255,0.16)' : (isDarkMode ? 'rgba(15, 23, 42, 0.75)' : '#ffffff') }]}> 
            <View style={styles.richCardHeader}>
              <MapPin size={14} color={isMe ? '#fff' : '#3b82f6'} />
              <Text style={[styles.richCardTitle, { color: isMe ? '#fff' : theme.textPrimary }]}>Địa điểm</Text>
            </View>
            <Text style={[styles.richCardPrimaryText, { color: isMe ? '#fff' : theme.textPrimary }]}>{location}</Text>
            <Text style={[styles.richCardSecondaryText, { color: isMe ? 'rgba(255,255,255,0.85)' : theme.textSecondary }]}>{detail}</Text>
          </View>
          <Text style={[isMe ? styles.msgTimeTextMe : styles.msgTimeTextOther, { color: theme.textMuted }]}>{msgTime}</Text>
        </View>
      );
    }

    if (msg.type === 'checklist') {
      const items = msg.payload?.items || [];
      return (
        <View style={isMe ? styles.meCardWrap : styles.otherCardWrap}>
          <View style={[styles.msgBubble, isMe ? styles.msgBubbleMe : styles.msgBubbleOther, styles.richCard, { backgroundColor: isMe ? 'rgba(255,255,255,0.16)' : (isDarkMode ? 'rgba(15, 23, 42, 0.75)' : '#ffffff') }]}> 
            <View style={styles.richCardHeader}>
              <ListChecks size={14} color={isMe ? '#fff' : '#10b981'} />
              <Text style={[styles.richCardTitle, { color: isMe ? '#fff' : theme.textPrimary }]}>Checklist</Text>
            </View>
            {items.map((item, index) => (
              <View key={`${msg.id}-${index}`} style={styles.checklistRow}>
                <Check size={12} color={isMe ? '#fff' : '#10b981'} />
                <Text style={[styles.richCardSecondaryText, { color: isMe ? 'rgba(255,255,255,0.9)' : theme.textSecondary }]}>{item}</Text>
              </View>
            ))}
          </View>
          <Text style={[isMe ? styles.msgTimeTextMe : styles.msgTimeTextOther, { color: theme.textMuted }]}>{msgTime}</Text>
        </View>
      );
    }

    if (msg.type === 'poll') {
      const title = msg.payload?.title || 'Bình chọn';
      const options = msg.payload?.options || [];
      return (
        <View style={isMe ? styles.meCardWrap : styles.otherCardWrap}>
          <View style={[styles.msgBubble, isMe ? styles.msgBubbleMe : styles.msgBubbleOther, styles.richCard, { backgroundColor: isMe ? 'rgba(255,255,255,0.16)' : (isDarkMode ? 'rgba(15, 23, 42, 0.75)' : '#ffffff') }]}> 
            <View style={styles.richCardHeader}>
              <BarChart3 size={14} color={isMe ? '#fff' : '#f59e0b'} />
              <Text style={[styles.richCardTitle, { color: isMe ? '#fff' : theme.textPrimary }]}>Bình chọn</Text>
            </View>
            <Text style={[styles.richCardPrimaryText, { color: isMe ? '#fff' : theme.textPrimary }]}>{title}</Text>
            {options.map((option, index) => {
              const selected = pollSelections[msg.id] === option;
              return (
                <Pressable
                  key={`${msg.id}-${index}`}
                  style={[styles.pollOptionBtn, { backgroundColor: selected ? (isMe ? 'rgba(255,255,255,0.22)' : 'rgba(59, 130, 246, 0.12)') : (isMe ? 'rgba(255,255,255,0.1)' : 'rgba(148, 163, 184, 0.08)') }]}
                  onPress={() => handleVotePoll(msg.id, option)}
                >
                  <Text style={[styles.richCardSecondaryText, { color: isMe ? '#fff' : theme.textSecondary }]}>{option}</Text>
                  {selected ? <Check size={12} color={isMe ? '#fff' : '#3b82f6'} /> : null}
                </Pressable>
              );
            })}
          </View>
          <Text style={[isMe ? styles.msgTimeTextMe : styles.msgTimeTextOther, { color: theme.textMuted }]}>{msgTime}</Text>
        </View>
      );
    }

    if (msg.type === 'ai') {
      const suggestion = msg.payload?.suggestion || 'AI đang đề xuất lịch trình phù hợp.';
      return (
        <View style={isMe ? styles.meCardWrap : styles.otherCardWrap}>
          <View style={[styles.msgBubble, isMe ? styles.msgBubbleMe : styles.msgBubbleOther, styles.richCard, { backgroundColor: isMe ? 'rgba(255,255,255,0.16)' : (isDarkMode ? 'rgba(15, 23, 42, 0.75)' : '#ffffff') }]}> 
            <View style={styles.richCardHeader}>
              <Bot size={14} color={isMe ? '#fff' : '#8b5cf6'} />
              <Text style={[styles.richCardTitle, { color: isMe ? '#fff' : theme.textPrimary }]}>Trợ lý AI</Text>
            </View>
            <Text style={[styles.richCardPrimaryText, { color: isMe ? '#fff' : theme.textPrimary }]}>{msg.payload?.prompt || 'Gợi ý cho chuyến đi'}</Text>
            <Text style={[styles.richCardSecondaryText, { color: isMe ? 'rgba(255,255,255,0.9)' : theme.textSecondary }]}>{suggestion}</Text>
          </View>
          <Text style={[isMe ? styles.msgTimeTextMe : styles.msgTimeTextOther, { color: theme.textMuted }]}>{msgTime}</Text>
        </View>
      );
    }

    if (msg.type === 'itinerary') {
      const title = msg.payload?.title || 'Lịch trình';
      const days = msg.payload?.days || 1;
      const activities = msg.payload?.activities || [];
      return (
        <View style={isMe ? styles.meCardWrap : styles.otherCardWrap}>
          <View style={[styles.msgBubble, isMe ? styles.msgBubbleMe : styles.msgBubbleOther, styles.richCard, { backgroundColor: isMe ? 'rgba(255,255,255,0.16)' : (isDarkMode ? 'rgba(15, 23, 42, 0.75)' : '#ffffff') }]}> 
            <View style={styles.richCardHeader}>
              <MapPin size={14} color={isMe ? '#fff' : '#ec4899'} />
              <Text style={[styles.richCardTitle, { color: isMe ? '#fff' : theme.textPrimary }]}>Lịch trình {days} ngày</Text>
            </View>
            <Text style={[styles.richCardPrimaryText, { color: isMe ? '#fff' : theme.textPrimary }]}>{title}</Text>
            {activities.length > 0 && (
              <View>
                {activities.slice(0, 3).map((activity, index) => (
                  <Text key={`${msg.id}-${index}`} style={[styles.richCardSecondaryText, { color: isMe ? 'rgba(255,255,255,0.85)' : theme.textSecondary, marginTop: 6 }]}>
                    • {activity?.description || activity}
                  </Text>
                ))}
                {activities.length > 3 && (
                  <Text style={[styles.richCardSecondaryText, { color: isMe ? 'rgba(255,255,255,0.7)' : theme.textMuted, marginTop: 6 }]}>
                    + {activities.length - 3} hoạt động khác
                  </Text>
                )}
              </View>
            )}
          </View>
          <Text style={[isMe ? styles.msgTimeTextMe : styles.msgTimeTextOther, { color: theme.textMuted }]}>{msgTime}</Text>
        </View>
      );
    }

    return (
      <View style={isMe ? styles.meTextWrap : null}>
        <LinearGradient
          colors={isMe ? ['#06b6d4', '#3b82f6'] : ['transparent', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.msgBubble, isMe ? styles.msgBubbleMe : styles.msgBubbleOther, !isMe ? { backgroundColor: isDarkMode ? 'rgba(30, 41, 59, 0.5)' : '#ffffff', borderColor: theme.border, borderLeftWidth: 3.5, borderLeftColor: '#3b82f6' } : null]}
        >
          <Text style={isMe ? styles.msgTextMe : [styles.msgTextContent, { color: theme.textPrimary }]}>{msg.text}</Text>
        </LinearGradient>
        <Text style={[isMe ? styles.msgTimeTextMe : styles.msgTimeTextOther, { color: theme.textMuted }]}>{msgTime}</Text>
      </View>
    );
  };

  return (
    <View style={styles.tabContainer}>
      {/* HEADER SECTION */}
      <View style={styles.socialHeader}>
        <View style={styles.headerTopRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Pressable 
              style={[styles.backBtn, { backgroundColor: theme.searchBg }]}
              onPress={() => onNavigateToTab && onNavigateToTab(prevScreen || 'social')}
            >
              <ChevronLeft size={20} color={theme.textPrimary} />
            </Pressable>
            <Text style={[styles.socialTitle, { color: theme.textPrimary }]}>Nhóm trò chuyện</Text>
          </View>
        </View>
        <Text style={[styles.socialSubtitle, { color: theme.textSecondary, marginLeft: 44 }]}>
          Kết nối và trò chuyện cùng bạn đồng hành du lịch
        </Text>
      </View>

      {/* Scrollable Groups Section */}
      <ScrollView 
        contentContainerStyle={{ paddingBottom: 100 }} 
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.groupsSection}>
          {/* Create Group Quick Action */}
          <Pressable
            style={[styles.createGroupBtnCard, { borderColor: theme.border }]}
            onPress={() => setGroupModalVisible(true)}
          >
            <LinearGradient
              colors={['#06b6d4', '#3b82f6']}
              style={styles.createGroupBtnGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Plus size={20} color="#fff" />
              <Text style={styles.createGroupBtnText}>Tạo nhóm trò chuyện mới</Text>
            </LinearGradient>
          </Pressable>

          {/* Groups List */}
          {groupsError ? (
            <View style={[styles.errorBanner, { backgroundColor: isDarkMode ? 'rgba(248, 113, 113, 0.15)' : 'rgba(254, 226, 226, 0.9)', borderColor: isDarkMode ? '#fca5a5' : '#fecaca' }]}>
              <Text style={[styles.errorText, { color: isDarkMode ? '#fee2e2' : '#b91c1c' }]}>
                {groupsError}
              </Text>
            </View>
          ) : null}

          {groups.map((group) => (
            <Pressable
              key={group.id}
              style={[styles.groupCard, { backgroundColor: theme.cardGlass, borderColor: theme.border }]}
              onPress={() => handleOpenChat(group)}
            >
              <Pressable
                onPress={(event) => {
                  event.stopPropagation();
                  handleOpenChat(group);
                }}
              >
                <Image source={{ uri: group.image }} style={styles.groupCoverImage} />
              </Pressable>
              <View style={styles.groupCardInfo}>
                <View style={styles.groupTitleRow}>
                  <Text numberOfLines={1} style={[styles.groupCardName, { color: theme.textPrimary }]}>{group.name}</Text>
                  <View style={[styles.groupMembersCount, { backgroundColor: theme.statusBg, borderColor: theme.border, borderWidth: 0.5 }]}>
                    <Users size={11} color="#3b82f6" />
                    <Text style={[styles.groupMembersText, { color: '#3b82f6' }]}>{group.members} TV</Text>
                  </View>
                </View>

                {/* Styled split tags */}
                <View style={styles.groupTagsContainer}>
                  {group.tag.split(' / ').map((t, idx) => {
                    const tagColors = getTagColors(t, isDarkMode);
                    return (
                      <View 
                        key={idx} 
                        style={[
                          styles.groupTagBadge, 
                          { 
                            backgroundColor: tagColors.bg, 
                            borderColor: tagColors.border 
                          }
                        ]}
                      >
                        <Text style={[styles.groupTagBadgeText, { color: tagColors.text }]}>{t}</Text>
                      </View>
                    );
                  })}
                </View>

                <Text numberOfLines={1} style={[styles.groupCardLastMsg, { color: theme.textSecondary }]}>
                  {group.lastMessage}
                </Text>
                <Pressable
                  style={[styles.groupActionBtn, { backgroundColor: isGroupMember(group) ? '#10b981' : '#3b82f6' }]}
                  onPress={() => isGroupMember(group) ? handleOpenChat(group) : handleJoinGroupDirect(group)}
                >
                  <Text style={styles.groupActionText}>{isGroupMember(group) ? 'Vào chat' : 'Tham gia'}</Text>
                </Pressable>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {/* ======================================================== */}
      {/* MODALS SECTION */}
      {/* ======================================================== */}

      {/* MODAL: CREATE GROUP */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={groupModalVisible}
        onRequestClose={() => setGroupModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: theme.cardGlass, borderColor: theme.border, height: 360 }]}>
            {/* Header */}
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.modalHeaderTitle, { color: theme.textPrimary }]}>Tạo nhóm trò chuyện</Text>
              <Pressable style={styles.closeModalBtn} onPress={() => setGroupModalVisible(false)}>
                <X size={20} color={theme.textPrimary} />
              </Pressable>
            </View>

            <View style={{ flex: 1, padding: 16 }}>
              {/* Group Name input */}
              <Text style={[styles.inputLabel, { color: theme.textPrimary }]}>Tên nhóm trò chuyện</Text>
              <View style={[styles.formInputGroup, { backgroundColor: theme.searchBg, borderColor: theme.searchBorder, marginTop: 6 }]}>
                <MessageCircle size={18} color="#3b82f6" />
                <TextInput
                  placeholder="e.g. Săn mây Y Tý cuối tuần, Tour đảo..."
                  placeholderTextColor={theme.textMuted}
                  value={newGroupName}
                  onChangeText={setNewGroupName}
                  style={[styles.formTextInput, { color: theme.textPrimary }]}
                />
              </View>

              {/* Group Tag Input */}
              {groupError ? (
                <Text style={[styles.errorText, { color: '#dc2626', marginBottom: 8 }]}>{groupError}</Text>
              ) : null}
              <Text style={[styles.inputLabel, { color: theme.textPrimary, marginTop: 16 }]}>Mục tiêu / Chủ đề</Text>
              <View style={[styles.formInputGroup, { backgroundColor: theme.searchBg, borderColor: theme.searchBorder, marginTop: 6 }]}>

                <Sparkles size={18} color="#f59e0b" />
                <TextInput
                  placeholder="e.g. Săn mây / Phượt / Đi chung xe..."
                  placeholderTextColor={theme.textMuted}
                  value={newGroupTag}
                  onChangeText={setNewGroupTag}
                  style={[styles.formTextInput, { color: theme.textPrimary }]}
                />
              </View>
            </View>

            {/* Footer */}
            <View style={[styles.modalFooter, { borderTopColor: theme.border }]}>
              <Pressable style={styles.modalSubmitBtn} onPress={handleSubmitGroup}>
                <LinearGradient
                  colors={['#06b6d4', '#3b82f6']}
                  style={styles.modalSubmitGradient}
                >
                  <Plus size={16} color="#fff" />
                  <Text style={styles.modalSubmitText}>Khởi tạo nhóm</Text>
                </LinearGradient>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL: ACTIVE CHAT SCREEN */}
      {selectedGroup && (
        <Modal
          animationType="fade"
          transparent={false}
          visible={chatModalVisible}
          onRequestClose={() => setChatModalVisible(false)}
        >
          <View style={[styles.chatRoomContainer, { backgroundColor: theme.background }]}>
            <LinearGradient
              colors={isDarkMode ? ['#0f172a', '#020617'] : ['#f8fafc', '#e2e8f0']}
              style={{ flex: 1 }}
            >
              {/* Header */}
              <View style={[styles.chatHeader, { backgroundColor: isDarkMode ? 'rgba(15, 23, 42, 0.85)' : 'rgba(255, 255, 255, 0.85)', borderBottomColor: theme.border }]}>
                <Pressable style={[styles.backChatBtn, { backgroundColor: theme.searchBg }]} onPress={() => setChatModalVisible(false)}>
                  <X size={18} color={theme.textPrimary} />
                </Pressable>
                <View style={styles.chatHeaderAvatarWrapper}>
                  <Image source={{ uri: selectedGroup.image }} style={styles.chatHeaderAvatar} />
                  <View style={styles.statusActiveDot} />
                </View>
                <Pressable
                  style={{ flex: 1, marginLeft: 12 }}
                  onPress={() => {
                    if (isCurrentGroupCreator) {
                      setShowMemberManagement((prev) => !prev);
                    }
                  }}
                >
                  <Text numberOfLines={1} style={[styles.chatHeaderName, { color: theme.textPrimary }]}>{selectedGroup.name}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                    <Text style={styles.chatHeaderMembers}>{selectedGroup.members} thành viên</Text>
                    <Text style={[styles.chatHeaderStatus, { color: '#10b981' }]}>• Đang hoạt động</Text>
                  </View>
                </Pressable>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Pressable 
                    style={[styles.chatInfoBtn, { backgroundColor: theme.searchBg }]} 
                    onPress={() => Alert.alert('Thông tin nhóm', `${selectedGroup.name}\nChủ đề: ${selectedGroup.tag}\nThành viên: ${selectedGroup.members}\n\nNhóm cộng đồng Vivu360 là nơi kết nối các phượt thủ và du khách chia sẻ kinh nghiệm du lịch ảo và thực tế.`)}
                  >
                    <Info size={16} color={theme.textSecondary} />
                  </Pressable>
                </View>
              </View>

              {selectedGroup && isCurrentGroupCreator && showMemberManagement ? (
                <View style={[styles.memberManagerCard, { backgroundColor: theme.cardGlass, borderColor: theme.border }]}> 
                  <Text style={[styles.memberManagerTitle, { color: theme.textPrimary }]}>Quản lý thành viên</Text>
                  <TextInput
                    placeholder='Nhập ID thành viên để thêm'
                    placeholderTextColor={theme.textMuted}
                    value={memberInput}
                    onChangeText={setMemberInput}
                    style={[styles.memberInputField, { backgroundColor: theme.searchBg, borderColor: theme.searchBorder, color: theme.textPrimary }]}
                  />
                  {memberActionError ? <Text style={[styles.memberFeedbackText, { color: '#dc2626' }]}>{memberActionError}</Text> : null}
                  {memberActionSuccess ? <Text style={[styles.memberFeedbackText, { color: '#22c55e' }]}>{memberActionSuccess}</Text> : null}
                  <Pressable style={[styles.memberActionBtn, { backgroundColor: '#3b82f6' }]} onPress={handleAddMember}>
                    <Text style={styles.memberActionBtnText}>Thêm thành viên</Text>
                  </Pressable>
                  <View style={styles.memberListHeader}>
                    <Text style={[styles.memberListTitle, { color: theme.textPrimary }]}>Danh sách thành viên</Text>
                    <Text style={[styles.memberListCount, { color: theme.textSecondary }]}>{selectedGroup.memberList?.length || 0} người</Text>
                  </View>
                  {(selectedGroup.memberList || []).map((member, idx) => (
                    <View key={`${normalizeMemberId(member) || idx}`} style={[styles.memberItem, { backgroundColor: theme.searchBg, borderColor: theme.searchBorder }]}> 
                      <Text style={[styles.memberItemText, { color: theme.textPrimary }]}>{getMemberLabel(member)}</Text>
                      {normalizeMemberId(member) !== currentUserId ? (
                        <Pressable style={styles.removeMemberBtn} onPress={() => handleRemoveMember(member)}>
                          <Text style={styles.removeMemberText}>Xóa</Text>
                        </Pressable>
                      ) : (
                        <Text style={[styles.memberSelfTag, { color: theme.textSecondary }]}>Bạn</Text>
                      )}
                    </View>
                  ))}
                </View>
              ) : null}

              {/* Message Stream */}
              <ScrollView 
                ref={messageStreamRef} 
                style={styles.messageStream}
                contentContainerStyle={{ paddingBottom: 24 }}
              >
                <View style={[styles.systemJoinMsg, { backgroundColor: isDarkMode ? 'rgba(59, 130, 246, 0.12)' : 'rgba(59, 130, 246, 0.05)', borderColor: isDarkMode ? 'rgba(59, 130, 246, 0.25)' : 'rgba(59, 130, 246, 0.15)' }]}>
                  <Text style={[styles.systemJoinText, { color: theme.textSecondary }]}>
                    Chào mừng bạn đến với nhóm chat! Nơi trao đổi kinh nghiệm phượt, homestay, ẩm thực du lịch tại Việt Nam. Hãy gửi lời chào nhé! 👋
                  </Text>
                </View>

                {renderSharedResources()}

                {/* Render Group messages */}
                {selectedGroup.messages && selectedGroup.messages.map((msg) => {
                  const isMe = msg.user === currentUserName;
                  const msgTime = getFormattedMsgTime(msg.id);
                  return (
                    <View key={msg.id} style={[styles.msgWrapper, isMe ? styles.msgWrapperMe : null]}>
                      {isMe ? (
                        <View style={{ alignItems: 'flex-end' }}>
                          {renderMessageContent(msg, isMe, msgTime)}
                        </View>
                      ) : (
                        <View style={styles.otherMsgRow}>
                          <Pressable onPress={() => { setChatModalVisible(false); handleOpenUserProfile(msg.user); }}>
                            <Image source={{ uri: getUserAvatarByName(msg.user) }} style={styles.otherMsgAvatar} />
                          </Pressable>
                          
                          <View style={styles.otherMsgCol}>
                            <View style={styles.otherMsgHeader}>
                              <Pressable onPress={() => { setChatModalVisible(false); handleOpenUserProfile(msg.user); }}>
                                <Text style={[styles.msgUserNameText, { color: theme.textPrimary }]}>{msg.user}</Text>
                              </Pressable>
                              {(() => {
                                const rank = getUserRankColors(msg.user);
                                return (
                                  <LinearGradient
                                    colors={rank.colors}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={styles.msgUserRankBadge}
                                  >
                                    <Award size={8} color={rank.iconColor} />
                                    <Text style={[styles.msgUserRankText, { color: rank.textColor }]}>
                                      {getUserLevelByName(msg.user)}
                                    </Text>
                                  </LinearGradient>
                                );
                              })()}
                            </View>
                            {renderMessageContent(msg, isMe, msgTime)}
                          </View>
                        </View>
                      )}
                    </View>
                  );
                })}
              </ScrollView>

              {/* Quick replies suggestions bar */}
              <View style={[styles.quickSuggestionsWrapper, { backgroundColor: isDarkMode ? 'rgba(15, 23, 42, 0.8)' : 'rgba(255, 255, 255, 0.8)', borderTopColor: theme.border }]}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.suggestionsScrollContent}>
                  {[
                    'Chào mọi người! 👋',
                    'Đẹp quá cả nhà ơi! 😍',
                    'Có ai ở đây không? 🙋‍♂️',
                    'Kinh nghiệm hữu ích quá! 👍',
                    'Đang có sự kiện gì hot không?',
                    'Đoàn mình đi mấy người thế?',
                    'Xin chào! 🇻🇳'
                  ].map((txt, index) => (
                    <Pressable
                      key={index}
                      style={({ pressed }) => [
                        styles.suggestionChip,
                        { backgroundColor: theme.searchBg, borderColor: theme.border },
                        pressed && { opacity: 0.7 }
                      ]}
                      onPress={() => setChatInput(txt)}
                    >
                      <Text style={[styles.suggestionChipText, { color: theme.textSecondary }]}>{txt}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              <View style={[styles.chatActionRow, { backgroundColor: isDarkMode ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255,255,255,0.95)' }]}> 
                <Pressable style={[styles.actionChip, { backgroundColor: theme.searchBg }]} onPress={() => openComposer('location')}>
                  <MapPin size={14} color="#3b82f6" />
                  <Text style={[styles.actionChipText, { color: theme.textSecondary }]}>Địa điểm</Text>
                </Pressable>
                <Pressable style={[styles.actionChip, { backgroundColor: theme.searchBg }]} onPress={() => openComposer('checklist')}>
                  <ListChecks size={14} color="#10b981" />
                  <Text style={[styles.actionChipText, { color: theme.textSecondary }]}>Checklist</Text>
                </Pressable>
                <Pressable style={[styles.actionChip, { backgroundColor: theme.searchBg }]} onPress={() => openComposer('poll')}>
                  <BarChart3 size={14} color="#f59e0b" />
                  <Text style={[styles.actionChipText, { color: theme.textSecondary }]}>Bình chọn</Text>
                </Pressable>
                <Pressable style={[styles.actionChip, { backgroundColor: theme.searchBg }]} onPress={() => openComposer('itinerary')}>
                  <MapPin size={14} color="#ec4899" />
                  <Text style={[styles.actionChipText, { color: theme.textSecondary }]}>Lịch trình</Text>
                </Pressable>
                <Pressable style={[styles.actionChip, { backgroundColor: theme.searchBg }]} onPress={() => openComposer('ai')}>
                  <Bot size={14} color="#8b5cf6" />
                  <Text style={[styles.actionChipText, { color: theme.textSecondary }]}>AI</Text>
                </Pressable>
              </View>

              {/* Input message container */}
              <View style={[styles.chatInputWrapper, { backgroundColor: isDarkMode ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.9)', borderTopColor: theme.border }]}>
                <View style={styles.chatInputInnerRow}>
                  <Pressable 
                    style={[styles.chatInputAttachBtn, { backgroundColor: theme.searchBg }]} 
                    onPress={() => Alert.alert('Đính kèm tệp', 'Tính năng đính kèm tệp và vị trí GPS đang được phát triển.')}
                  >
                    <Paperclip size={16} color={theme.textSecondary} />
                  </Pressable>
                  <Pressable 
                    style={[styles.chatInputAttachBtn, { backgroundColor: theme.searchBg, marginRight: 4 }]} 
                    onPress={() => Alert.alert('Chụp ảnh', 'Tính năng chia sẻ ảnh chụp trực tiếp cần quyền truy cập máy ảnh.')}
                  >
                    <Camera size={16} color={theme.textSecondary} />
                  </Pressable>
                  
                  <View style={{ flex: 1, position: 'relative' }}>
                    <TextInput
                      placeholder="Nhập tin nhắn trò chuyện..."
                      placeholderTextColor={theme.textMuted}
                      value={chatInput}
                      onChangeText={setChatInput}
                      style={[styles.chatInputField, { color: theme.textPrimary, backgroundColor: theme.searchBg, borderColor: theme.searchBorder }]}
                    />
                    <Pressable style={styles.emojiFieldBtn}>
                      <Smile size={16} color={theme.textMuted} />
                    </Pressable>
                  </View>
                  
                  <Pressable style={styles.sendMsgBtn} onPress={handleSendChatMessage}>
                    <LinearGradient
                      colors={['#06b6d4', '#3b82f6']}
                      style={styles.sendMsgGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <Send size={14} color="#fff" />
                    </LinearGradient>
                  </Pressable>
                </View>
              </View>

              <Modal
                animationType="slide"
                transparent={true}
                visible={composerModalVisible}
                onRequestClose={() => {
                  setComposerModalVisible(false);
                  setComposerMode(null);
                  resetComposerForm();
                }}
              >
                <View style={styles.modalBackdrop}>
                  <View style={[styles.modalCard, { backgroundColor: theme.cardGlass, borderColor: theme.border, height: composerMode === 'checklist' ? 520 : composerMode === 'poll' ? 540 : composerMode === 'itinerary' ? 560 : 420 }]}> 
                    <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}> 
                      <Text style={[styles.modalHeaderTitle, { color: theme.textPrimary }]}> 
                        {composerMode === 'location' ? 'Chia sẻ địa điểm' : composerMode === 'checklist' ? 'Tạo checklist' : composerMode === 'poll' ? 'Tạo bình chọn' : composerMode === 'itinerary' ? 'Tạo lịch trình' : 'Trợ lý AI'}
                      </Text>
                      <Pressable style={styles.closeModalBtn} onPress={() => { setComposerModalVisible(false); setComposerMode(null); resetComposerForm(); }}>
                        <X size={20} color={theme.textPrimary} />
                      </Pressable>
                    </View>

                    <View style={{ flex: 1, padding: 16 }}>
                      {composerMode === 'location' ? (
                        <>
                          <Text style={[styles.inputLabel, { color: theme.textPrimary }]}>Tên địa điểm</Text>
                          <View style={[styles.formInputGroup, { backgroundColor: theme.searchBg, borderColor: theme.searchBorder, marginTop: 6 }]}> 
                            <MapPin size={16} color="#3b82f6" />
                            <TextInput
                              placeholder="Ví dụ: Bãi biển An Bàng"
                              placeholderTextColor={theme.textMuted}
                              value={composerForm.location}
                              onChangeText={(value) => updateComposerField('location', value)}
                              style={[styles.formTextInput, { color: theme.textPrimary }]}
                            />
                          </View>
                          <Text style={[styles.inputLabel, { color: theme.textPrimary, marginTop: 14 }]}>Ghi chú</Text>
                          <View style={[styles.formInputGroup, { backgroundColor: theme.searchBg, borderColor: theme.searchBorder, marginTop: 6, height: 90, alignItems: 'flex-start', paddingVertical: 10 }]}> 
                            <TextInput
                              placeholder="Mô tả điểm đến, thời gian, lưu ý..."
                              placeholderTextColor={theme.textMuted}
                              value={composerForm.detail}
                              multiline
                              onChangeText={(value) => updateComposerField('detail', value)}
                              style={[styles.formTextInput, { color: theme.textPrimary, height: 60, textAlignVertical: 'top' }]}
                            />
                          </View>
                        </>
                      ) : null}

                      {composerMode === 'checklist' ? (
                        <>
                          <Text style={[styles.inputLabel, { color: theme.textPrimary }]}>Danh sách việc cần làm</Text>
                          {composerForm.checklist.map((item, index) => (
                            <View key={index} style={[styles.composerInlineRow, { marginTop: index === 0 ? 8 : 10 }]}> 
                              <View style={[styles.formInputGroup, { backgroundColor: theme.searchBg, borderColor: theme.searchBorder, flex: 1, marginTop: 0 }]}> 
                                <ListChecks size={16} color="#10b981" />
                                <TextInput
                                  placeholder={`Việc ${index + 1}`}
                                  placeholderTextColor={theme.textMuted}
                                  value={item}
                                  onChangeText={(value) => updateChecklistItem(index, value)}
                                  style={[styles.formTextInput, { color: theme.textPrimary }]}
                                />
                              </View>
                              {composerForm.checklist.length > 1 ? (
                                <Pressable style={styles.smallGhostBtn} onPress={() => removeChecklistItem(index)}>
                                  <X size={14} color={theme.textSecondary} />
                                </Pressable>
                              ) : null}
                            </View>
                          ))}
                          <Pressable style={styles.smallActionBtn} onPress={addChecklistItem}>
                            <Plus size={14} color="#fff" />
                            <Text style={styles.smallActionText}>Thêm việc</Text>
                          </Pressable>
                        </>
                      ) : null}

                      {composerMode === 'poll' ? (
                        <>
                          <Text style={[styles.inputLabel, { color: theme.textPrimary }]}>Tiêu đề bình chọn</Text>
                          <View style={[styles.formInputGroup, { backgroundColor: theme.searchBg, borderColor: theme.searchBorder, marginTop: 6 }]}> 
                            <BarChart3 size={16} color="#f59e0b" />
                            <TextInput
                              placeholder="Ví dụ: Chọn địa điểm dừng chân"
                              placeholderTextColor={theme.textMuted}
                              value={composerForm.pollTitle}
                              onChangeText={(value) => updateComposerField('pollTitle', value)}
                              style={[styles.formTextInput, { color: theme.textPrimary }]}
                            />
                          </View>
                          <Text style={[styles.inputLabel, { color: theme.textPrimary, marginTop: 14 }]}>Các lựa chọn</Text>
                          {composerForm.pollOptions.map((option, index) => (
                            <View key={index} style={[styles.composerInlineRow, { marginTop: index === 0 ? 8 : 10 }]}> 
                              <View style={[styles.formInputGroup, { backgroundColor: theme.searchBg, borderColor: theme.searchBorder, flex: 1, marginTop: 0 }]}> 
                                <TextInput
                                  placeholder={`Lựa chọn ${index + 1}`}
                                  placeholderTextColor={theme.textMuted}
                                  value={option}
                                  onChangeText={(value) => updatePollOption(index, value)}
                                  style={[styles.formTextInput, { color: theme.textPrimary }]}
                                />
                              </View>
                            </View>
                          ))}
                          <Pressable style={styles.smallActionBtn} onPress={addPollOption}>
                            <Plus size={14} color="#fff" />
                            <Text style={styles.smallActionText}>Thêm lựa chọn</Text>
                          </Pressable>
                        </>
                      ) : null}

                      {composerMode === 'itinerary' ? (
                        <>
                          <Text style={[styles.inputLabel, { color: theme.textPrimary }]}>Tiêu đề lịch trình</Text>
                          <View style={[styles.formInputGroup, { backgroundColor: theme.searchBg, borderColor: theme.searchBorder, marginTop: 6 }]}> 
                            <MapPin size={16} color="#ec4899" />
                            <TextInput
                              placeholder="Ví dụ: Hành trình miền Tây 3 ngày"
                              placeholderTextColor={theme.textMuted}
                              value={composerForm.itineraryTitle}
                              onChangeText={(value) => updateComposerField('itineraryTitle', value)}
                              style={[styles.formTextInput, { color: theme.textPrimary }]}
                            />
                          </View>
                          <Text style={[styles.inputLabel, { color: theme.textPrimary, marginTop: 12 }]}>Số ngày</Text>
                          <View style={[styles.formInputGroup, { backgroundColor: theme.searchBg, borderColor: theme.searchBorder, marginTop: 6 }]}> 
                            <TextInput
                              placeholder="1"
                              placeholderTextColor={theme.textMuted}
                              value={composerForm.itineraryDays.toString()}
                              onChangeText={(value) => updateComposerField('itineraryDays', value)}
                              keyboardType="number-pad"
                              style={[styles.formTextInput, { color: theme.textPrimary }]}
                            />
                          </View>
                          <Text style={[styles.inputLabel, { color: theme.textPrimary, marginTop: 12 }]}>Hoạt động</Text>
                          {composerForm.itineraryActivities.map((activity, index) => (
                            <View key={index} style={[styles.composerInlineRow, { marginTop: index === 0 ? 8 : 10 }]}> 
                              <View style={[styles.formInputGroup, { backgroundColor: theme.searchBg, borderColor: theme.searchBorder, flex: 1, marginTop: 0 }]}> 
                                <TextInput
                                  placeholder={`Hoạt động ${index + 1}`}
                                  placeholderTextColor={theme.textMuted}
                                  value={activity}
                                  onChangeText={(value) => updateItineraryActivity(index, value)}
                                  style={[styles.formTextInput, { color: theme.textPrimary }]}
                                />
                              </View>
                              <Pressable style={[styles.removeItemBtn, { marginLeft: 8 }]} onPress={() => removeItineraryActivity(index)}>
                                <X size={14} color="#fff" />
                              </Pressable>
                            </View>
                          ))}
                          <Pressable style={styles.smallActionBtn} onPress={addItineraryActivity}>
                            <Plus size={14} color="#fff" />
                            <Text style={styles.smallActionText}>Thêm hoạt động</Text>
                          </Pressable>
                        </>
                      ) : null}

                      {composerMode === 'ai' ? (
                        <>
                          <Text style={[styles.inputLabel, { color: theme.textPrimary }]}>Câu hỏi cho trợ lý AI</Text>
                          <View style={[styles.formInputGroup, { backgroundColor: theme.searchBg, borderColor: theme.searchBorder, marginTop: 6, height: 110, alignItems: 'flex-start', paddingVertical: 10 }]}> 
                            <TextInput
                              placeholder="Ví dụ: Gợi ý 2 địa điểm đẹp và phù hợp cho nhóm 6 người"
                              placeholderTextColor={theme.textMuted}
                              value={composerForm.aiPrompt}
                              multiline
                              onChangeText={(value) => updateComposerField('aiPrompt', value)}
                              style={[styles.formTextInput, { color: theme.textPrimary, height: 80, textAlignVertical: 'top' }]}
                            />
                          </View>
                        </>
                      ) : null}
                    </View>

                    <View style={[styles.modalFooter, { borderTopColor: theme.border }]}> 
                      <Pressable style={styles.modalSubmitBtn} onPress={handleSubmitComposer}>
                        <LinearGradient colors={['#06b6d4', '#3b82f6']} style={styles.modalSubmitGradient}>
                          <Send size={14} color="#fff" />
                          <Text style={styles.modalSubmitText}>Gửi</Text>
                        </LinearGradient>
                      </Pressable>
                    </View>
                  </View>
                </View>
              </Modal>
            </LinearGradient>
          </View>
        </Modal>
      )}

      {/* USER PROFILE MODAL */}
      <UserProfileModal
        username={targetUsername}
        visible={profileModalVisible}
        onClose={() => setProfileModalVisible(false)}
        isDarkMode={isDarkMode}
        theme={theme}
        currentUser={currentUser}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tabContainer: { flex: 1, width: '100%' },

  // Header styles
  socialHeader: { paddingHorizontal: 16, paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 12 : 44 },
  socialTitle: { fontSize: 24, fontWeight: '900', letterSpacing: -0.5 },
  socialSubtitle: { fontSize: 12, fontWeight: '500', marginTop: 4, lineHeight: 16 },

  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // GROUPS SCREEN STYLES
  groupsSection: { paddingHorizontal: 16, marginTop: 20 },
  createGroupBtnCard: {
    height: 48,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    marginBottom: 16,
  },
  createGroupBtnGradient: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  createGroupBtnText: { color: '#fff', fontSize: 13.5, fontWeight: '800' },

  // Group Card
  groupCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    padding: 12,
    gap: 12,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1.5,
  },
  groupCoverImage: { width: 68, height: 68, borderRadius: 14 },
  groupCardInfo: { flex: 1 },
  groupTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  groupCardName: { fontSize: 14.5, fontWeight: '800', flex: 1, letterSpacing: -0.2 },
  groupMembersCount: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  groupMembersText: { fontSize: 9.5, fontWeight: '800' },
  groupCardTag: { fontSize: 10, color: '#3b82f6', fontWeight: '800', marginTop: 3 },
  groupCardLastMsg: { fontSize: 11.5, fontWeight: '500', marginTop: 6, opacity: 0.8 },
  groupActionBtn: {
    marginTop: 10,
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  groupActionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  memberManagerCard: {
    marginHorizontal: 16,
    marginVertical: 16,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
  },
  memberManagerTitle: {
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 12,
  },
  memberInputField: {
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  memberActionBtn: {
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  memberActionBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '800',
  },
  memberFeedbackText: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },
  memberListHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  memberListTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  memberListCount: {
    fontSize: 12,
    fontWeight: '600',
  },
  memberItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  memberItemText: {
    fontSize: 13,
    fontWeight: '700',
  },
  removeMemberBtn: {
    backgroundColor: '#ef4444',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  removeMemberText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  memberSelfTag: {
    fontSize: 12,
    fontWeight: '700',
    opacity: 0.7,
  },
  memberNote: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 18,
  },

  // Modal styles
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: {
    width: '100%',
    height: height * 0.7,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingBottom: 24,
  },
  modalHeader: {
    height: 58,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  modalHeaderTitle: { fontSize: 16, fontWeight: '900' },
  closeModalBtn: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },

  inputLabel: { fontSize: 12, fontWeight: '800' },
  formInputGroup: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  formTextInput: { flex: 1, fontSize: 13, fontWeight: '600', marginLeft: 10 },

  modalFooter: { borderTopWidth: 1, padding: 16 },
  modalSubmitBtn: { height: 46, borderRadius: 12, overflow: 'hidden' },
  modalSubmitGradient: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  modalSubmitText: { color: '#fff', fontSize: 14, fontWeight: '800' },

  // Group Card tag badges
  groupTagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  groupTagBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 0.5,
  },
  groupTagBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
  },

  // Chat room screen
  chatRoomContainer: { flex: 1 },
  chatHeader: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
    zIndex: 10,
  },
  backChatBtn: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  chatHeaderAvatarWrapper: {
    position: 'relative',
    marginLeft: 10,
  },
  chatHeaderAvatar: { width: 38, height: 38, borderRadius: 12 },
  statusActiveDot: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10b981',
    borderWidth: 1.5,
    borderColor: '#fff',
  },
  chatHeaderName: { fontSize: 14.5, fontWeight: '900', letterSpacing: -0.2 },
  chatHeaderMembers: { fontSize: 10, color: '#94a3b8', fontWeight: '700' },
  chatHeaderStatus: { fontSize: 10, fontWeight: '800' },
  chatInfoBtn: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },

  messageStream: { flex: 1, padding: 16 },
  systemJoinMsg: {
    padding: 12,
    borderRadius: 14,
    borderWidth: 0.8,
    marginVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  systemJoinText: { fontSize: 11, fontWeight: '600', textAlign: 'center', lineHeight: 16 },

  msgWrapper: { marginBottom: 14, maxWidth: '82%' },
  msgWrapperMe: { alignSelf: 'flex-end' },
  
  // Me bubble details
  msgBubbleMe: { 
    borderRadius: 18, 
    borderBottomRightRadius: 3, 
    paddingHorizontal: 14,
    paddingVertical: 10, 
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 2,
  },
  msgTextMe: { color: '#fff', fontSize: 13, fontWeight: '600', lineHeight: 18 },
  msgMetaMe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
    marginRight: 4,
    alignSelf: 'flex-end',
  },
  msgTimeTextMe: { fontSize: 9.5, fontWeight: '600' },

  // Other bubble details
  otherMsgRow: {
    flexDirection: 'row',
    gap: 10,
  },
  otherMsgAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
  },
  otherMsgCol: {
    flex: 1,
    alignItems: 'flex-start',
  },
  otherMsgHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  msgUserNameText: { fontSize: 11, fontWeight: '800', letterSpacing: -0.1 },
  
  msgUserRankBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  msgUserRankText: {
    fontSize: 8,
    fontWeight: '800',
  },

  msgBubble: { 
    borderRadius: 18, 
    paddingHorizontal: 14,
    paddingVertical: 10, 
    borderWidth: 0.8,
  },
  msgBubbleOther: { 
    borderBottomLeftRadius: 3, 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  msgTextContent: { fontSize: 13, fontWeight: '600', lineHeight: 18 },
  msgTimeTextOther: { fontSize: 9.5, fontWeight: '600', marginTop: 4, marginLeft: 4 },
  meTextWrap: { alignItems: 'flex-end' },
  meCardWrap: { alignItems: 'flex-end' },
  otherCardWrap: { alignItems: 'flex-start' },
  richCard: {
    minWidth: 220,
    maxWidth: '100%',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 0.8,
    borderRadius: 16,
  },
  richCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  richCardTitle: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  richCardPrimaryText: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 4,
  },
  richCardSecondaryText: {
    fontSize: 11.5,
    fontWeight: '600',
    lineHeight: 18,
  },
  resourceSection: {
    borderWidth: 0.8,
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    gap: 8,
  },
  resourceSectionTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    marginBottom: 2,
  },
  resourceCard: {
    borderWidth: 0.7,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  resourceCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resourceCardTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    flex: 1,
  },
  resourceCardMeta: {
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 4,
    lineHeight: 15,
  },
  checklistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  pollOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 6,
  },
  composerInlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  smallGhostBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(148, 163, 184, 0.15)',
  },
  smallActionBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#3b82f6',
  },
  smallActionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },

  // Quick suggestions suggestions chips
  quickSuggestionsWrapper: {
    borderTopWidth: 1,
    paddingVertical: 8,
  },
  chatActionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 0.6,
    borderBottomWidth: 0.6,
  },
  actionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 99,
  },
  actionChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  suggestionsScrollContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  suggestionChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 0.8,
  },
  suggestionChipText: {
    fontSize: 11,
    fontWeight: '700',
  },

  // Input area styling
  chatInputWrapper: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderTopWidth: 1,
  },
  chatInputInnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chatInputAttachBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatInputField: {
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    paddingLeft: 14,
    paddingRight: 40,
    fontSize: 12.5,
    fontWeight: '600',
    flex: 1,
  },
  emojiFieldBtn: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
  sendMsgBtn: { 
    width: 38, 
    height: 38, 
    borderRadius: 19, 
    overflow: 'hidden',
    shadowColor: '#06b6d4',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  sendMsgGradient: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  joinLeaveBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    minWidth: 96,
    alignItems: 'center',
    justifyContent: 'center',
  },
  joinLeaveText: {
    color: '#ffffff',
    fontSize: 11.5,
    fontWeight: '800',
  },
  errorBanner: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
