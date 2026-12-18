// Memilih ikon dari nama singkat.
import { RiHomeHeartLine, RiCalendarScheduleFill, RiMoonLine, RiSunLine } from 'react-icons/ri';
import {
  FaTasks, FaDice, FaLeaf, FaDiagnoses, FaImages, FaUser, FaPlay, FaPause, FaRedoAlt, FaEye, FaEyeSlash
} from 'react-icons/fa';
import { FaRegAddressCard, FaFireFlameCurved, FaHandshakeSimple } from 'react-icons/fa6';
import { BiHappyBeaming } from 'react-icons/bi';
import { PiFlowerFill } from 'react-icons/pi';
import { BsEmojiFrown, BsEmojiDizzyFill, BsEmojiWink } from 'react-icons/bs';
import { CgDanger } from 'react-icons/cg';
import { LuListTodo } from 'react-icons/lu';
import { TbLeafMaple } from 'react-icons/tb';
import { MdOutlineTimer } from 'react-icons/md';

const ICONS = {
  home: RiHomeHeartLine,
  tasks: FaTasks,
  profile: FaRegAddressCard,
  hello: BiHappyBeaming,
  flower: PiFlowerFill,
  sad: BsEmojiFrown,
  dizzy: BsEmojiDizzyFill,
  wink: BsEmojiWink,
  danger: CgDanger,
  dice: FaDice,
  todo: LuListTodo,
  fire: FaFireFlameCurved,
  schedule: RiCalendarScheduleFill,
  handshake: FaHandshakeSimple,
  leaf: FaLeaf,
  maple: TbLeafMaple,
  timer: MdOutlineTimer,
  breath: FaDiagnoses,
  photo: FaImages,
  user: FaUser,
  play: FaPlay,
  pause: FaPause,
  reset: FaRedoAlt,
  eye: FaEye,
  eyeOff: FaEyeSlash,
  moon: RiMoonLine,
  sun: RiSunLine
};

export default function Icon({ name }) {
  const Component = ICONS[name];
  if (!Component) return null;
  return (
    <span className="ico">
      <Component />
    </span>
  );
}
